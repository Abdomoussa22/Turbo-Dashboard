"use client";

import {useState} from "react";
import {collection, addDoc, getDocs} from "firebase/firestore";
import {db} from "@/lib/firebase.client";

export default function TestFirebasePage() {
  const [result, setResult] = useState("");

  async function addCar() {
    const ref = await addDoc(collection(db, "cars"), {
      name: "Test Car",
      status: "available",
      createdAt: Date.now()
    });
    setResult(`Added doc: ${ref.id}`);
  }

  async function listCars() {
    const snap = await getDocs(collection(db, "cars"));
    setResult(`Cars count: ${snap.size}`);
  }

  return (
    <div style={{padding: 20}}>
      <h1>Firebase Emulator Test</h1>
      <div style={{display: "flex", gap: 12}}>
        <button onClick={addCar}>Add Car</button>
        <button onClick={listCars}>List Cars</button>
      </div>
      <pre style={{marginTop: 16}}>{result}</pre>
    </div>
  );
}