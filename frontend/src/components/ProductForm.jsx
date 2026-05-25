import { useState, useEffect } from 'react'
import './ProductForm.css'

const CATEGORIAS = ['Tecnología', 'Ropa', 'Libros', 'Alimentos', 'Hogar', 'Otro']

export default function ProductForm({ inicial, onSubmit, cargando, onCancel }) {
  const [form, setForm] = useState({
    titulo: '', descripcion: '', precio: '', categoria: '', imagen: '', stock: ''
  })

  useEffect(() => {
    if (inicial) setForm({
      titulo:      inicial.titulo      ?? '',
      descripcion: inicial.descripcion ?? '',
      precio:      inicial.precio      ?? '',
      categoria:   inicial.categoria   ?? '',
      imagen:      inicial.imagen      ?? '',
      stock:       inicial.stock       ?? ''
    })
    else setForm({ titulo: '', descripcion: '', precio: '', categoria: '', imagen: '', stock: '' })
  }, [inicial])

  const set = e => setForm({ ...form, [e.target.name]: e.target.value })

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({ ...form, precio: Number(form.precio), stock: Number(form.stock) || 0 })
  }

  return (
    <form onSubmit={handleSubmit} className="pf-form">
      <div className="pf-grid">
        <div className="pf-field pf-full">
          <label>Título del producto</label>
          <input name="titulo" value={form.titulo} onChange={set}
            placeholder="Ej: Laptop HP 14 pulgadas" required />
        </div>

        <div className="pf-field pf-full">
          <label>Descripción</label>
          <textarea name="descripcion" value={form.descripcion} onChange={set}
            placeholder="Describe el producto: características, estado, qué incluye…" required rows={3} />
        </div>

        <div className="pf-field">
          <label>Precio (COP)</label>
          <div className="pf-input-icon">
            <span className="pf-icon-left">$</span>
            <input name="precio" type="number" value={form.precio} onChange={set}
              placeholder="0" required min={0} style={{ paddingLeft: '2rem' }} />
          </div>
        </div>

        <div className="pf-field">
          <label>Categoría</label>
          <select name="categoria" value={form.categoria} onChange={set} required>
            <option value="">Selecciona una categoría…</option>
            {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="pf-field">
          <label>
            Stock disponible
            <span className="pf-hint">¿Cuántas unidades tienes?</span>
          </label>
          <input name="stock" type="number" value={form.stock} onChange={set}
            placeholder="0" min={0} />
        </div>

        <div className="pf-field pf-full">
          <label>
            URL de imagen
            <span className="pf-hint">Opcional — pega un link de imagen</span>
          </label>
          <input name="imagen" value={form.imagen} onChange={set}
            placeholder="https://ejemplo.com/foto.jpg" />
          {form.imagen && (
            <div className="pf-img-preview">
              <img src={form.imagen} alt="preview" onError={e => e.target.style.display='none'} />
            </div>
          )}
        </div>
      </div>

      <div className="pf-actions">
        <button type="submit" className="pf-btn-primary" disabled={cargando}>
          {cargando ? (
            <>
              <span className="pf-spinner" />
              Guardando…
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                <polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
              </svg>
              Guardar producto
            </>
          )}
        </button>
        <button type="button" className="pf-btn-cancel" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  )
}
