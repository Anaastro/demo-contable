'use client';
import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/app/lib/firebaseConfig';

// Exportamos el type para usarlo en MegaDashboard
export type Nomina = {
  empleado: string;
  periodo: string;
  salarioBruto: number;
  descuentos: number;
  aportesPatronales: number;
  neto: number;
};

const collectionName = 'sueldos';

export default function SueldosCumplimiento() {
  const [form, setForm] = useState<Partial<Nomina>>({
    empleado: '',
    periodo: '',
    salarioBruto: 0,
    descuentos: 0,
    aportesPatronales: 0,
    neto: 0,
  });
  const [list, setList] = useState<Nomina[]>([]);
  const [loading, setLoading] = useState(false);

  const calcular = () => {
    const bruto = Number(form.salarioBruto || 0);
    const descuentos = Number(form.descuentos || Math.round(bruto * 0.12 * 100) / 100); // 12%
    const aportes = Number(form.aportesPatronales || Math.round(bruto * 0.20 * 100) / 100); // 20%
    const neto = Math.round((bruto - descuentos) * 100) / 100;

    setForm({ ...form, descuentos, aportesPatronales: aportes, neto });
    return { bruto, descuentos, aportes: aportes, neto };
  };

  const guardar = async () => {
    if (!form.empleado || !form.periodo) return alert('Falta empleado o periodo');

    const calc = calcular();
    const payload: Nomina = {
      empleado: String(form.empleado),
      periodo: String(form.periodo),
      salarioBruto: calc.bruto,
      descuentos: calc.descuentos,
      aportesPatronales: calc.aportes,
      neto: calc.neto,
    };

    setLoading(true);
    try {
      await addDoc(collection(db, collectionName), { ...payload, createdAt: serverTimestamp() });
      setList((prev) => [...prev, payload]);
      setForm({ empleado: '', periodo: '', salarioBruto: 0, descuentos: 0, aportesPatronales: 0, neto: 0 });
    } catch (e) {
      console.error(e);
      alert('Error guardando nómina');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white border rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Sueldos y cumplimiento</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <input
          placeholder="Empleado"
          value={form.empleado || ''}
          onChange={(e) => setForm({ ...form, empleado: e.target.value })}
          className="p-2 border rounded"
        />
        <input
          type="month"
          value={form.periodo || ''}
          onChange={(e) => setForm({ ...form, periodo: e.target.value })}
          className="p-2 border rounded"
        />
        <input
          type="number"
          placeholder="Salario bruto"
          value={form.salarioBruto || ''}
          onChange={(e) => setForm({ ...form, salarioBruto: parseFloat(e.target.value || '0') })}
          className="p-2 border rounded"
        />
      </div>

      <div className="flex gap-3 mb-4">
        <button onClick={calcular} className="bg-gray-200 px-4 py-2 rounded">
          Calcular
        </button>
        <button
          onClick={guardar}
          className="bg-blue-600 text-white px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? 'Guardando...' : 'Guardar nómina'}
        </button>
      </div>

      <div className="text-sm">
        <p>
          Descuentos: <strong>{form.descuentos ?? '—'}</strong>
        </p>
        <p>
          Aportes patronales: <strong>{form.aportesPatronales ?? '—'}</strong>
        </p>
        <p>
          Neto a pagar: <strong>{form.neto ?? '—'}</strong>
        </p>
      </div>

      <div className="mt-4">
        <h3 className="font-medium">Nóminas guardadas</h3>
        <ul className="text-sm mt-2 space-y-1">
          {list.map((n, i) => (
            <li key={i}>
              {n.periodo} — {n.empleado} — Neto: {n.neto}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
