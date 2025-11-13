'use client';
import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
// Importa tu Firestore desde tu configuración actual
import { db } from '@/app/lib/firebaseConfig';

export type Movimiento = {
  fecha: string;
  descripcion: string;
  tipo: 'Entrada' | 'Salida';
  monto: number;
  medio: 'Caja' | 'Banco';
};

const collectionName = 'banca_caja';

export default function BancaCaja() {
  const [form, setForm] = useState<Movimiento>({
    fecha: '',
    descripcion: '',
    tipo: 'Entrada',
    monto: 0,
    medio: 'Caja',
  });
  const [movs, setMovs] = useState<Movimiento[]>([]);
  const [loading, setLoading] = useState(false);

  const agregar = async () => {
    if (!form.fecha || !form.descripcion || !form.monto)
      return alert('Completa los campos');

    setLoading(true);
    try {
      await addDoc(collection(db, collectionName), { ...form, createdAt: serverTimestamp() });
      setMovs((prev) => [...prev, form]);
      setForm({ fecha: '', descripcion: '', tipo: 'Entrada', monto: 0, medio: 'Caja' });
    } catch (e) {
      console.error(e);
      alert('Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  const saldoCaja = movs
    .filter((m) => m.medio === 'Caja')
    .reduce((s, m) => s + (m.tipo === 'Entrada' ? m.monto : -m.monto), 0);

  const saldoBanco = movs
    .filter((m) => m.medio === 'Banco')
    .reduce((s, m) => s + (m.tipo === 'Entrada' ? m.monto : -m.monto), 0);

  return (
    <div className="p-6 bg-white border rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Banca y caja</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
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
        <select
          value={form.tipo}
          onChange={(e) => setForm({ ...form, tipo: e.target.value as any })}
          className="p-2 border rounded"
        >
          <option>Entrada</option>
          <option>Salida</option>
        </select>
        <select
          value={form.medio}
          onChange={(e) => setForm({ ...form, medio: e.target.value as any })}
          className="p-2 border rounded"
        >
          <option>Caja</option>
          <option>Banco</option>
        </select>
      </div>

      <div className="flex gap-3 mb-4">
        <input
          type="number"
          step="0.01"
          placeholder="Monto"
          value={form.monto || ''}
          onChange={(e) => setForm({ ...form, monto: parseFloat(e.target.value || '0') })}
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

      <div className="mb-3">
        <p className="text-sm">
          Saldo Caja: <strong>{saldoCaja.toFixed(2)}</strong>
        </p>
        <p className="text-sm">
          Saldo Banco: <strong>{saldoBanco.toFixed(2)}</strong>
        </p>
      </div>

      <div>
        <h3 className="font-medium">Movimientos recientes</h3>
        <ul className="text-sm mt-2 space-y-1">
          {movs.map((m, i) => (
            <li key={i}>
              {m.fecha} — {m.medio} — {m.tipo} — {m.descripcion} — {m.monto}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
