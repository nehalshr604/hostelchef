// Ek label + input ka jodi. Error ho toh neeche laal text dikhega.
function FormField({ label, id, error, ...inputProps }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        className={`bg-card border rounded-xl px-4 py-3 outline-none transition-colors
          focus:border-terracotta focus:ring-2 focus:ring-terracotta/20
          ${error ? 'border-red-400' : 'border-line'}`}
        {...inputProps}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}

export default FormField