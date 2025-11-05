import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/database';

// IMPORTANT: Replace with your actual Firebase configuration
// You can find this in your Firebase project settings.
// These are example values to prevent the app from crashing on start.
const firebaseConfig = {
  apiKey: "AIzaSyC_placeholder_api_key",
  authDomain: "kopiloka-pos-demo.firebaseapp.com",
  databaseURL: "https://kopiloka-pos-demo-default-rtdb.firebaseio.com",
  projectId: "kopiloka-pos-demo",
  storageBucket: "kopiloka-pos-demo.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:placeholder123456"
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const app = firebase.app();
export const auth = firebase.auth();
export const db = firebase.database();
