// הסמל: צריח ("בית") שעומד על ספר פתוח. אצל הילדים יש לו פנים.
export default function Logo({ face }) {
  return <svg className="mark" viewBox="0 0 64 64" aria-hidden="true">
    <path className="m-rook" d="M15 5h9v6h4V5h8v6h4V5h9v14a3 3 0 01-1 2.2L43 26l2.6 19.5Q38 45 32 49.5 26 45 18.4 45.5L21 26l-5-4.8A3 3 0 0115 19z" />
    {face ? <g className="m-face"><circle cx="27.5" cy="30" r="2.4" /><circle cx="36.5" cy="30" r="2.4" /><path d="M27 36q5 5 10 0" fill="none" strokeWidth="2.6" strokeLinecap="round" /></g>
      : <path className="m-door" d="M27.5 47v-9a4.5 4.5 0 019 0v9Q34 48 32 49.5 30 48 27.5 47z" />}
    <path className="m-book" d="M30.5 54.5Q20 46.5 3 49v10q17-2.5 27.5 4zM33.5 54.5Q44 46.5 61 49v10q-17-2.5-27.5 4z" />
  </svg>
}
