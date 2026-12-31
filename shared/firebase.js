// Rally — Firebase compartilhado (home + jogos online).
// A config vivia copiada em 6 arquivos e o SDK era importado no topo de cada
// jogo, mesmo para quem só jogava local. Agora o SDK só baixa quando algo
// realmente precisa dele: abrir uma sala online ou enviar feedback.

const firebaseConfig = {
    apiKey: "AIzaSyBtTEr0O_CY1fwINvPyDAR0XxC2Y8P-abU",
    authDomain: "rally-ae562.firebaseapp.com",
    projectId: "rally-ae562",
    storageBucket: "rally-ae562.firebasestorage.app",
    messagingSenderId: "901583949711",
    appId: "1:901583949711:web:55361fdf42a828bf6305fa",
    measurementId: "G-NELGBWXQ81"
};

let loading = null;

// Baixa o SDK (uma vez) e devolve { db, auth, firestore, authFns }.
export function loadFirebase() {
    if (!loading) {
        loading = (async () => {
            const [{ initializeApp }, firestore, authFns] = await Promise.all([
                import('https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js'),
                import('https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js'),
                import('https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js'),
            ]);
            const app = initializeApp(firebaseConfig);
            return {
                db: firestore.getFirestore(app),
                auth: authFns.getAuth(app),
                firestore,
                authFns,
            };
        })();
    }
    return loading;
}

// Login anônimo compartilhado pelos jogos online. Devolve o uid ou null.
export async function signInAnon() {
    const { auth, authFns } = await loadFirebase();
    if (auth.currentUser) return auth.currentUser.uid;
    const cred = await authFns.signInAnonymously(auth);
    return cred.user.uid;
}
