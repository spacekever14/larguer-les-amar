import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { professionalEmailTemplates } from '../data/professionalEmailTemplates';
import { additionalEmailTemplates } from '../data/additionalEmailTemplates';

interface EmailSettings {
  smtp_host: string;
  smtp_port: number;
  smtp_secure: boolean;
  smtp_user: string;
  smtp_password?: string;
  from_email: string;
  from_name: string;
  auto_send_order_confirmation: boolean;
  auto_send_status_updates: boolean;
  auto_send_invoices: boolean;
  auto_send_welcome: boolean;
  low_stock_alert_email: string;
  provider: 'custom' | 'gmail' | 'outlook' | 'yahoo';
  connection_mode: 'standard' | 'oauth2' | 'app_password';
}

interface EmailTemplate {
  id: number;
  name: string;
  type: string;
  subject: string;
  content: string;
  active: boolean;
}

interface EmailSchedule {
  id: number;
  name: string;
  template_id: number;
  recipient_type: 'all_customers' | 'new_customers' | 'inactive_customers' | 'specific_emails';
  recipients?: string[];
  schedule_type: 'immediate' | 'daily' | 'weekly' | 'monthly';
  schedule_time?: string;
  active: boolean;
  last_sent?: string;
  next_send?: string;
}

interface EmailLog {
  id: number;
  recipient_email: string;
  recipient_name: string;
  subject: string;
  email_type: string;
  status: string;
  error_message?: string;
  sent_at?: string;
  created_at: string;
  order_id?: number;
  user_id?: number;
  firstName?: string;
  lastName?: string;
}

interface EmailStats {
  total: number;
  sent: number;
  failed: number;
  pending: number;
  byType: Array<{ email_type: string; count: number }>;
  last30Days: Array<{ date: string; count: number }>;
}

const EmailManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'settings' | 'templates' | 'scheduling' | 'logs' | 'stats' | 'test'>('settings');
  const [settings, setSettings] = useState<EmailSettings>({
    smtp_host: '',
    smtp_port: 587,
    smtp_secure: false,
    smtp_user: '',
    smtp_password: '',
    from_email: '',
    from_name: 'Larguer les Amar',
    auto_send_order_confirmation: true,
    auto_send_status_updates: true,
    auto_send_invoices: true,
    auto_send_welcome: true,
    low_stock_alert_email: '',
    provider: 'custom',
    connection_mode: 'standard'
  });

  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [schedules, setSchedules] = useState<EmailSchedule[]>([]);
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [stats, setStats] = useState<EmailStats | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [testEmail, setTestEmail] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([
        loadTemplates(),
        loadSchedules(),
        loadLogs(),
        loadStats()
      ]);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    }
  };

  const loadTemplates = async () => {
    try {
      const response = await axios.get('/api/email-templates');
      setTemplates(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des templates:', error);
    }
  };

  const loadSchedules = async () => {
    try {
      const response = await axios.get('/api/email-schedules');
      setSchedules(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des plannings:', error);
    }
  };

  const loadLogs = async () => {
    try {
      const response = await axios.get('/api/email-logs');
      setLogs(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des logs:', error);
    }
  };

  const loadStats = async () => {
    try {
      const response = await axios.get('/api/email-stats');
      setStats(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    }
  };

  const loadProfessionalTemplates = async () => {
    try {
      setLoading(true);
      const allTemplates = [...professionalEmailTemplates, ...additionalEmailTemplates];

      for (const template of allTemplates) {
        try {
          await axios.post('/api/email-templates', {
            name: template.name,
            type: template.type,
            subject: template.subject,
            content: template.content,
            active: template.active
          });
        } catch (error) {
          // Ignore les erreurs de templates déjà existants
          console.log(`Template ${template.name} déjà existant ou erreur:`, error);
        }
      }

      await loadTemplates();
      alert('Templates professionnels chargés avec succès !');
    } catch (error) {
      console.error('Erreur lors du chargement des templates professionnels:', error);
      alert('Erreur lors du chargement des templates');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setLoading(true);
      await axios.post('/api/email-settings', settings);
      alert('Paramètres sauvegardés avec succès !');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      alert('Erreur lors de la sauvegarde des paramètres');
    } finally {
      setLoading(false);
    }
  };

  const createTemplate = async (templateData: Omit<EmailTemplate, 'id'>) => {
    try {
      const response = await axios.post('/api/email-templates', templateData);
      await loadTemplates();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Erreur lors de la création du template:', error);
    }
  };

  const updateTemplate = async (template: EmailTemplate) => {
    try {
      await axios.put(`/api/email-templates/${template.id}`, template);
      await loadTemplates();
      setShowModal(false);
      setEditingTemplate(null);
      resetForm();
    } catch (error) {
      console.error('Erreur lors de la mise à jour du template:', error);
    }
  };

  const deleteTemplate = async (id: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce template ?')) {
      try {
        await axios.delete(`/api/email-templates/${id}`);
        await loadTemplates();
      } catch (error) {
        console.error('Erreur lors de la suppression du template:', error);
      }
    }
  };

  const resetForm = () => {
    setEditingTemplate(null);
  };

  const sendTestEmail = async () => {
    if (!testEmail) {
      alert('Veuillez entrer une adresse email de test');
      return;
    }

    try {
      setLoading(true);
      await axios.post('/api/test-email', { email: testEmail });
      alert('Email de test envoyé avec succès !');
      setTestEmail('');
    } catch (error) {
      console.error('Erreur lors de l\'envoi du test:', error);
      alert('Erreur lors de l\'envoi de l\'email de test');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'text-green-600';
      case 'failed': return 'text-red-600';
      case 'pending': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent': return '✅';
      case 'failed': return '❌';
      case 'pending': return '⏳';
      default: return '📧';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'settings', label: 'Paramètres SMTP', icon: '⚙️' },
            { id: 'templates', label: 'Templates', icon: '📧' },
            { id: 'scheduling', label: 'Planification', icon: '📅' },
            { id: 'logs', label: 'Historique', icon: '📋' },
            { id: 'stats', label: 'Statistiques', icon: '📊' },
            { id: 'test', label: 'Test Email', icon: '🧪' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fournisseur SMTP
              </label>
              <select
                value={settings.provider}
                onChange={(e) => setSettings({ ...settings, provider: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="custom">Personnalisé</option>
                <option value="gmail">Gmail</option>
                <option value="outlook">Outlook</option>
                <option value="yahoo">Yahoo</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mode de connexion
              </label>
              <select
                value={settings.connection_mode}
                onChange={(e) => setSettings({ ...settings, connection_mode: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="standard">Standard</option>
                <option value="oauth2">OAuth2</option>
                <option value="app_password">Mot de passe d'application</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Serveur SMTP
              </label>
              <input
                type="text"
                value={settings.smtp_host}
                onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="smtp.gmail.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Port SMTP
              </label>
              <input
                type="number"
                value={settings.smtp_port}
                onChange={(e) => setSettings({ ...settings, smtp_port: parseInt(e.target.value) || 587 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email expéditeur
              </label>
              <input
                type="email"
                value={settings.from_email}
                onChange={(e) => setSettings({ ...settings, from_email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="votre@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom expéditeur
              </label>
              <input
                type="text"
                value={settings.from_name}
                onChange={(e) => setSettings({ ...settings, from_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Larguer les Amar"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Utilisateur SMTP
              </label>
              <input
                type="text"
                value={settings.smtp_user}
                onChange={(e) => setSettings({ ...settings, smtp_user: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="votre@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe SMTP
              </label>
              <input
                type="password"
                value={settings.smtp_password || ''}
                onChange={(e) => setSettings({ ...settings, smtp_password: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">Envois automatiques</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'auto_send_welcome', label: 'Email de bienvenue' },
                { key: 'auto_send_order_confirmation', label: 'Confirmation de commande' },
                { key: 'auto_send_status_updates', label: 'Mises à jour de statut' },
                { key: 'auto_send_invoices', label: 'Factures' }
              ].map((item) => (
                <label key={item.key} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings[item.key as keyof EmailSettings] as boolean}
                    onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email d'alerte stock faible
            </label>
            <input
              type="email"
              value={settings.low_stock_alert_email}
              onChange={(e) => setSettings({ ...settings, low_stock_alert_email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="alertes@larguerlesamar.com"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={saveSettings}
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Sauvegarde...' : '💾 Sauvegarder'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Templates d'emails professionnels</h3>
            <div className="flex space-x-3">
              <button
                onClick={loadProfessionalTemplates}
                disabled={loading}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Chargement...' : '📧 Charger templates pro'}
              </button>
              <button
                onClick={() => {
                  const newTemplate = {
                    name: 'Nouveau template',
                    type: 'custom',
                    subject: 'Sujet du template',
                    content: '<p>Contenu du template</p>',
                    active: true
                  };
                  createTemplate(newTemplate);
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                ➕ Nouveau template
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {templates.map((template) => (
              <div key={template.id} className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-medium text-gray-900">{template.name}</h4>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        template.type === 'welcome' ? 'bg-green-100 text-green-800' :
                        template.type === 'order' ? 'bg-blue-100 text-blue-800' :
                        template.type === 'newsletter' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {template.type}
                      </span>
                      {!template.active && (
                        <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">
                          Inactif
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{template.subject}</p>
                    <div className="text-xs text-gray-500">
                      ID: {template.id}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setEditingTemplate(template);
                        setShowModal(true);
                      }}
                      className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                    >
                      ✏️ Modifier
                    </button>
                    <button
                      onClick={() => deleteTemplate(template.id)}
                      className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                    >
                      🗑️ Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Historique des emails</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Destinataire
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sujet
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {log.recipient_name || log.recipient_email}
                      </div>
                      <div className="text-sm text-gray-500">{log.recipient_email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.subject}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                        {log.email_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(log.status)}`}>
                        {getStatusIcon(log.status)} {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(log.sent_at || log.created_at).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'stats' && stats && (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold">Statistiques des emails</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-blue-600">Total</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.sent}</div>
              <div className="text-sm text-green-600">Envoyés</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
              <div className="text-sm text-red-600">Échoués</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-yellow-600">En attente</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'test' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Test d'envoi d'email</h3>
          <div className="max-w-md">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adresse email de test
            </label>
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="test@example.com"
            />
            <button
              onClick={sendTestEmail}
              disabled={loading || !testEmail}
              className="mt-4 w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Envoi...' : '📧 Envoyer email de test'}
            </button>
          </div>
        </div>
      )}

      {showModal && editingTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Modifier le template</h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingTemplate(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (editingTemplate) {
                updateTemplate(editingTemplate);
              }
            }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom du template
                </label>
                <input
                  type="text"
                  value={editingTemplate.name}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type
                </label>
                <select
                  value={editingTemplate.type}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="welcome">Bienvenue</option>
                  <option value="order">Commande</option>
                  <option value="newsletter">Newsletter</option>
                  <option value="custom">Personnalisé</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sujet
                </label>
                <input
                  type="text"
                  value={editingTemplate.subject}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contenu HTML
                </label>
                <textarea
                  value={editingTemplate.content}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, content: e.target.value })}
                  rows={15}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  placeholder="Entrez le contenu HTML de votre email..."
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTemplate(null);
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Modifier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailManager;
