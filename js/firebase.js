// Firebase Web SDK (compat) para manter compatibilidade com o JavaScript atual do CompostaJá.
// A configuração abaixo identifica o aplicativo web; ela não substitui as regras de segurança.
const firebaseConfig = {
  apiKey: "AIzaSyDMQattljQj-mF-RLfYC7c05ZQb7qmek2w",
  authDomain: "compostaja-d7568.firebaseapp.com",
  projectId: "compostaja-d7568",
  storageBucket: "compostaja-d7568.firebasestorage.app",
  messagingSenderId: "952878422336",
  appId: "1:952878422336:web:8ebf7c50997407a25102a5"
};

if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
window.auth = firebase.auth();
window.db = firebase.firestore();
