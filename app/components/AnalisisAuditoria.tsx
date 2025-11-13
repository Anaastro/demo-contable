'use client';
import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/app/lib/firebaseConfig';
// Este componente hace un análisis simple a partir de datos manuales
export default function AnalisisAuditoria() {
  const [ingresos, setIngresos] = useState<number>(0);
  const [egresos, setEgresos] = useState<number>(0);
  const [activo, setActivo] = useState<number>(0);
  const [pasivo, setPasivo] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const collectionName = 'analisis_auditoria';

  const generarEstados = () => {
    const utilidad = ingresos - egresos;
    const patrimonio = activo - pasivo;
    return { utilidad, patrimonio };
  };

  const guardarInforme = async () => {
    const estados = generarEstados();
    setLoading(true);
    try {
      await addDoc(collection(db, collectionName), {
        ingresos,
        egresos,
        activo,
        pasivo,
        ...estados,
        createdAt: serverTimestamp(),
      });
      alert('Informe guardado');
    } catch (e) {
      console.error(e);
      alert('Error guardando informe');
    } finally {
      setLoading(false);
    }
  };

  const { utilidad, patrimonio } = generarEstados();

  return (
    <div className="p-6 bg-white border rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Análisis financiero y auditoría</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <input
          type="number"
          placeholder="Ingresos"
          value={ingresos || ''}
          onChange={(e) => setIngresos(parseFloat(e.target.value || '0'))}
          className="p-2 border rounded"
        />
        <input
          type="number"
          placeholder="Egresos"
          value={egresos || ''}
          onChange={(e) => setEgresos(parseFloat(e.target.value || '0'))}
          className="p-2 border rounded"
        />
        <input
          type="number"
          placeholder="Activo"
          value={activo || ''}
          onChange={(e) => setActivo(parseFloat(e.target.value || '0'))}
          className="p-2 border rounded"
        />
        <input
          type="number"
          placeholder="Pasivo"
          value={pasivo || ''}
          onChange={(e) => setPasivo(parseFloat(e.target.value || '0'))}
          className="p-2 border rounded"
        />
      </div>

      <div className="mb-4">
        <p>Utilidad (P&L): <strong>{utilidad.toFixed(2)}</strong></p>
        <p>Patrimonio: <strong>{patrimonio.toFixed(2)}</strong></p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={guardarInforme}
          className="bg-blue-600 text-white px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? 'Guardando...' : 'Guardar informe'}
        </button>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(
              JSON.stringify({ ingresos, egresos, activo, pasivo, utilidad, patrimonio })
            );
          }}
          className="bg-gray-200 px-4 py-2 rounded"
        >
          Copiar JSON
        </button>
      </div>
    </div>
  );
}
