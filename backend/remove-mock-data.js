const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'services', 'visitStatsService.ts');

console.log('🧹 Suppression des données mock du visitStatsService...');

// Lire le fichier actuel
let content = fs.readFileSync(filePath, 'utf8');

// Remplacements pour retourner des données vides au lieu de mock
const replacements = [
  {
    from: 'return this.getMockCountryStats();',
    to: 'return [];'
  },
  {
    from: 'return this.getMockReferrerStats();',
    to: 'return [];'
  },
  {
    from: 'return this.getMockPostStats();',
    to: 'return [];'
  },
  {
    from: 'return this.getMockSearchTermStats();',
    to: 'return [];'
  },
  {
    from: 'return this.getMockDeviceStats();',
    to: 'return [];'
  },
  {
    from: 'return this.getMockBrowserStats();',
    to: 'return [];'
  },
  {
    from: 'return this.getMockRealtimeStats();',
    to: 'return { currentVisitors: 0, viewsPerMinute: 0, bounceRate: 0, averageSessionDuration: "0:00", topPages: [] };'
  },
  {
    from: 'return this.getMockTimeStats();',
    to: 'return [];'
  },
  {
    from: 'return this.getMockTimelineData(period);',
    to: 'return { success: true, period, groupBy: "day", data: [], totalDays: 0 };'
  }
];

// Appliquer tous les remplacements
replacements.forEach(replacement => {
  content = content.replace(replacement.from, replacement.to);
  console.log(`✅ Remplacé: ${replacement.from.substring(0, 30)}...`);
});

// Supprimer toutes les méthodes mock (de getMockStats jusqu'à la fin de la classe)
const mockStartIndex = content.indexOf('  private getMockStats():');
if (mockStartIndex !== -1) {
  // Trouver la fin de la classe (avant export)
  const classEndIndex = content.indexOf('\nexport const visitStatsService');
  if (classEndIndex !== -1) {
    // Garder la fermeture de classe
    const beforeMock = content.substring(0, mockStartIndex);
    const afterMock = content.substring(classEndIndex);
    content = beforeMock + '}' + afterMock;
    console.log('✅ Toutes les méthodes mock supprimées');
  }
}

// Écrire le fichier modifié
fs.writeFileSync(filePath, content, 'utf8');
console.log('✅ visitStatsService.ts nettoyé - plus de données mock');
