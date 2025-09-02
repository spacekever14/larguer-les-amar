// Test de l'upload d'images pour les variantes
// Ce fichier peut être utilisé pour tester manuellement l'upload

const testImageUpload = async () => {
  // Créer un fichier de test (simulé)
  const testFile = new File(['test image content'], 'test-image.jpg', {
    type: 'image/jpeg'
  });

  const formData = new FormData();
  formData.append('image', testFile);

  try {
    const response = await fetch('http://localhost:3001/api/upload-image', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: formData
    });

    const result = await response.json();
    console.log('Upload result:', result);

    if (response.ok) {
      console.log('✅ Upload réussi!');
      console.log('Image URL:', result.imageUrl);
    } else {
      console.error('❌ Erreur upload:', result.error);
    }
  } catch (error) {
    console.error('❌ Erreur réseau:', error);
  }
};

// Pour tester, décommentez la ligne suivante dans la console du navigateur:
// testImageUpload();
