 import React, { useState } from 'react';
import { INVENTORY_CATEGORIES } from '../data/inventoryMock';
import { InventoryCategory, ProductInventory } from '../types/inventory';

export interface SaveEntryPayload {
  isNewProduct: boolean;
  sku: string;
  productName: string;
  category: InventoryCategory;
  quantity: number;
  unitCostCOP: number;
  minStock: number;
  entryDate: string;
  notes: string;
}

interface RegistrarEntradaScreenProps {
  products: ProductInventory[];
  onSaveEntry: (payload: SaveEntryPayload) => void;
  onCancel: () => void;
}

export function RegistrarEntradaScreen({
  products,
  onSaveEntry,
  onCancel,
}: RegistrarEntradaScreenProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [isNewProduct, setIsNewProduct] = useState<boolean>(products.length === 0);
  const [selectedSku, setSelectedSku] = useState<string>(products[0]?.sku ?? '');
  const [productName, setProductName] = useState<string>('');
  const [category, setCategory] = useState<InventoryCategory>(
    INVENTORY_CATEGORIES[0] ?? 'Electrónica y accesorios'
  );
  const [skuInput, setSkuInput] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('');
  const [unitCostCOP, setUnitCostCOP] = useState<string>('');
  const [minStock, setMinStock] = useState<string>('5');
  const [entryDate, setEntryDate] = useState<string>(today);
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const qtyNum = Number(quantity);
    const costNum = Number(unitCostCOP);
    const minStockNum = Math.max(0, Math.round(Number(minStock) || 0));

    if (!Number.isInteger(qtyNum) || qtyNum <= 0) {
      setError('Ingresa una cantidad entera mayor a 0.');
      return;
    }

    if (Number.isNaN(costNum) || costNum <= 0) {
      setError('Ingresa un valor unitario en COP mayor a 0.');
      return;
    }

    if (isNewProduct) {
      const cleanName = productName.trim();
      if (!cleanName) {
        setError('Escribe el nombre del nuevo producto.');
        return;
      }

      const generatedSku =
        skuInput.trim().toUpperCase() ||
        `${cleanName.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase().padEnd(3, 'X')}-${Date.now().toString().slice(-4)}`;

      onSaveEntry({
        isNewProduct: true,
        sku: generatedSku,
        productName: cleanName,
        category,
        quantity: qtyNum,
        unitCostCOP: Math.round(costNum),
        minStock: minStockNum,
        entryDate,
        notes: notes.trim(),
      });
      return;
    }

    const existing = products.find((p) => p.sku === selectedSku);
    if (!existing) {
      setError('Selecciona un producto válido o cambia a "Crear producto nuevo".');
      return;
    }

    onSaveEntry({
      isNewProduct: false,
      sku: existing.sku,
      productName: existing.name,
      category: existing.category,
      quantity: qtyNum,
      unitCostCOP: Math.round(costNum),
      minStock: existing.minStock,
      entryDate,
      notes: notes.trim(),
    });
  };

  return (
    <section className="max-w-2xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 shadow-xs space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
          Registrar entrada de mercancía
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Crea un producto desde cero o suma unidades a uno ya registrado.
        </p>
      </div>

      {products.length > 0 && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsNewProduct(true)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              isNewProduct
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            Crear producto nuevo
          </button>
          <button
            type="button"
            onClick={() => setIsNewProduct(false)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              !isNewProduct
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            Producto existente
          </button>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isNewProduct ? (
          <>
            <div>
              <label className="block text-xs font-semibold mb-1">Nombre del producto *</label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Ej. Intercomunicador Y12"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Categoría *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as InventoryCategory)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  {INVENTORY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">SKU / Código (opcional)</label>
                <input
                  type="text"
                  value={skuInput}
                  onChange={(e) => setSkuInput(e.target.value)}
                  placeholder="Se genera solo si lo dejas vacío"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                />
              </div>
            </div>
          </>
        ) : (
          <div>
            <label className="block text-xs font-semibold mb-1">Producto</label>
            <select
              value={selectedSku}
              onChange={(e) => setSelectedSku(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              {products.map((prod) => (
                <option key={prod.sku} value={prod.sku}>
                  {prod.name} ({prod.sku})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Cantidad *</label>
            <input
              type="number"
              min={1}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="0"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Valor unitario (COP) *</label>
            <input
              type="number"
              min={1}
              step={1}
              value={unitCostCOP}
              onChange={(e) => setUnitCostCOP(e.target.value)}
              placeholder="0"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          {isNewProduct && (
            <div>
              <label className="block text-xs font-semibold mb-1">Stock mínimo</label>
              <input
                type="number"
                min={0}
                step={1}
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Fecha de entrada</label>
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Observación (opcional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Compra a proveedor"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="pt-3 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
          >
            Guardar entrada
          </button>
        </div>
      </form>
    </section>
  );
}
