'use client';
import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
// Importa tu Firestore desde donde lo configuraste en App Router
import { db } from '@/app/lib/firebaseConfig';

export type Transaccion = {
  fecha: string;
  descripcion: string;
  tipo: 'Ingreso' | 'Gasto';
  monto: number;
  cuenta: string;
};

const collectionName = 'transacciones';

export default function GestionTransacciones() {
  const [form, setForm] = useState<Transaccion>({
    fecha: '',
    descripcion: '',
    tipo: 'Ingreso',
    monto: 0,
    cuenta: '',
  });
  const [list, setList] = useState<Transaccion[]>([]);
  const [loading, setLoading] = useState(false);

  const agregar = async () => {
    if (!form.fecha || !form.descripcion || !form.cuenta || !form.monto)
      return alert('Completa todos los campos');

    setLoading(true);
    try {
      await addDoc(collection(db, collectionName), {
        ...form,
        createdAt: serverTimestamp(),
      });
      setList((prev) => [...prev, form]);
      setForm({ fecha: '', descripcion: '', tipo: 'Ingreso', monto: 0, cuenta: '' });
    } catch (e) {
      console.error(e);
      alert('Error guardando transacción');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white border rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Gestión de transacciones</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <input
          type="date"
          value={form.fecha}
          onChange={(e) => setForm({ ...form, fecha: e.target.value })}
          className="p-2 border rounded"
        />
        <input
          placeholder="Descripción"
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          className="p-2 border rounded"
        />
        <input
          placeholder="Cuenta contable"
          value={form.cuenta}
          onChange={(e) => setForm({ ...form, cuenta: e.target.value })}
          className="p-2 border rounded"
        />
      </div>

      <div className="flex gap-3 mb-4">
        <select
          value={form.tipo}
          onChange={(e) => setForm({ ...form, tipo: e.target.value as any })}
          className="p-2 border rounded"
        >
          <option>Ingreso</option>
          <option>Gasto</option>
        </select>
        <input
          type="number"
          step="0.01"
          placeholder="Monto"
          value={form.monto || ''}
          onChange={(e) =>
            setForm({ ...form, monto: parseFloat(e.target.value || '0') })
          }
          className="p-2 border rounded"
        />
        <button
          onClick={agregar}
          className="bg-blue-600 text-white px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? 'Guardando...' : 'Agregar'}
        </button>
      </div>

      <div>
        <h3 className="font-medium mb-2">Transacciones registradas (temporal)</h3>
        <ul className="text-sm space-y-1">
          {list.map((t, i) => (
            <li key={i}>
              {t.fecha} — {t.tipo} — {t.descripcion} — {t.monto} ({t.cuenta})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
