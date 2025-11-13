'use client';
import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/app/lib/firebaseConfig'; 

// Exportamos el type para usarlo en otros componentes
export type ItemInv = {
  sku: string;
  nombre: string;
  cantidad: number;
  costoUnitario: number;
};

const collectionName = 'inventarios';

export default function InventariosCostos() {
  const [form, setForm] = useState<ItemInv>({
    sku: '',
    nombre: '',
    cantidad: 0,
    costoUnitario: 0,
  });
  const [items, setItems] = useState<ItemInv[]>([]);
  const [loading, setLoading] = useState(false);

  const agregar = async () => {
    if (!form.sku || !form.nombre || form.cantidad <= 0)
      return alert('Completa SKU, nombre y cantidad > 0');

    setLoading(true);
    try {
      await addDoc(collection(db, collectionName), { ...form, createdAt: serverTimestamp() });
      setItems((prev) => [...prev, form]);
      setForm({ sku: '', nombre: '', cantidad: 0, costoUnitario: 0 });
    } catch (e) {
      console.error(e);
      alert('Error al guardar inventario');
    } finally {
      setLoading(false);
    }
  };

  const stockTotal = items.reduce((s, it) => s + it.cantidad, 0);
  const costoTotal = items.reduce((s, it) => s + it.cantidad * it.costoUnitario, 0);

  return (
    <div className="p-6 bg-white border rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Inventarios y costos</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <input
          placeholder="SKU"
          value={form.sku}
          onChange={(e) => setForm({ ...form, sku: e.target.value })}
          className="p-2 border rounded"
        />
        <input
          placeholder="Nombre"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className="p-2 border rounded"
        />
        <input
          type="number"
          placeholder="Cantidad"
          value={form.cantidad || ''}
          onChange={(e) => setForm({ ...form, cantidad: parseFloat(e.target.value || '0') })}
          className="p-2 border rounded"
        />
        <input
          type="number"
          step="0.01"
          placeholder="Costo unitario"
          value={form.costoUnitario || ''}
          onChange={(e) => setForm({ ...form, costoUnitario: parseFloat(e.target.value || '0') })}
          className="p-2 border rounded"
        />
      </div>

      <div className="flex gap-3 mb-4">
        <button
          onClick={agregar}
          className="bg-blue-600 text-white px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? 'Guardando...' : 'Agregar'}
        </button>
        <p className="self-center text-sm">
          Items: <strong>{items.length}</strong>
        </p>
      </div>

      <div>
        <p className="text-sm">
          Stock total: <strong>{stockTotal}</strong>
        </p>
        <p className="text-sm">
          Costo total: <strong>{costoTotal.toFixed(2)}</strong>
        </p>

        <ul className="mt-3 text-sm space-y-1">
          {items.map((it, i) => (
            <li key={i}>
              {it.sku} — {it.nombre} — Cant: {it.cantidad} — Costo U: {it.costoUnitario}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
