// הסמל: מלך שחמט שגופו נפתח לדפי ספר. אצל הילדים יש לו פנים.
export default function Logo({ face }) {
  return <svg className="mark" viewBox="0 0 96 96" aria-hidden="true">
    <g className="m-top"><circle className="m-gold" cx="48" cy="7" r="5" /><path className="m-gold" d="M26 17.5C34.5 21.5 42 19.5 48 14 54 19.5 61.5 21.5 70 17.500L62.5 39h-29z" />
      {face && <g className="m-face"><circle cx="42" cy="26.5" r="2.7" /><circle cx="54" cy="26.5" r="2.7" /><path d="M42.5 32q5.5 4.5 11 0" fill="none" strokeWidth="2.8" strokeLinecap="round" /></g>}</g>
    <rect className="m-body" x="31" y="42" width="34" height="5.5" rx="2.75" />
    <path className="m-body" d="M46.2 50.500H38C37.5 62 29 70.5 11 73.5 27 73.5 39.5 77 46.2 85zM49.8 50.500H58C58.5 62 67 70.5 85 73.5 69 73.5 56.5 77 49.8 85z" />
    <path className="m-cover" d="M8 80.500C26 79.5 40 83 48 92 56 83 70 79.5 88 80.5" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}
