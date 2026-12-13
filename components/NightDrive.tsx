/** A two-ink street scene shared by the welcome and account screens. */
export function NightDrive() {
  return (
    <svg className="night-drive" viewBox="0 0 500 128" aria-hidden="true" focusable="false">
      <g fill="#b6c3ff">
        <circle cx="376" cy="61" r="44" />
        <path
          d="M145 51h55l-8-4h-25l-5-4h-9zM270 24h60l-8-4h-13l-7-6h-16zM44 86h51V72h17v14h29V61h20v23h10V73h14v13h60V52h15V35h19v22h12v13h17V52h14V40h14v46h132v10H44z"
          opacity=".42"
        />
        <path d="M106 31l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM229 14l1 4 5 1-5 1-1 4-1-4-5-1 5-1zM445 19l1 4 5 1-5 1-1 4-1-4-5-1 5-1z" />
      </g>
      <g fill="var(--ink)">
        <path d="M289 96V76h30V65h18V53h11v21h13V42l20-9v49h7V64h12V52h10V27h14v55h30v15z" />
        <path d="M326 62h110v2H326zm-5 7h110v3H321zm38-19h46v2h-46z" />
      </g>
      <path
        stroke="#b6c3ff"
        strokeWidth="2"
        d="M365 47h12m-12 5h12m-12 5h12m-12 5h12m-12 5h12m39-35v25m-80 26h105M14 96h461M0 108h488m-402 8h77m-133 0h33m248 0h134m-186 5h55"
      />
      <g fill="var(--lime)">
        {["translate(65 29)", "translate(456 51) scale(-.68 .68)"].map((transform) => (
          <path
            key={transform}
            transform={transform}
            d="M1 0Q-25-15-39 10Q-21 2-9 4Q-30 6-29 30Q-17 14-3 9Q-16 21-7 36L2 10Q12 39 5 68H14Q18 31 6 7Q24 15 29 31Q33 11 15 5Q31 5 43 14Q36-9 7 0Q19-14 31-12Q14-24 2-5Q-7-25-31-18Q-9-14 1 0Z"
          />
        ))}
        <path d="M103 89h65v2h-65zm20 10h56v2h-56zm26-18h35v2h-35z" />
        <g stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round">
          <path d="M172 101l-1-21 10-3 25-22q5-5 15-5h49q9 0 16 5l34 21 37 7 7 10v10H175z" />
          <path d="M171 89h192v8H171z" fill="var(--ink)" />
          <path
            d="M190 76l23-19h23l-4 19zm51 0 4-19h25q5 0 11 4l23 15z"
            fill="var(--ink)"
          />
          <path d="M348 86h11l4 7h-15z" fill="var(--paper)" />
          <path d="M169 96h198v7H169z" />
          {[208, 326].map((x) => (
            <g key={x}>
              <circle cx={x} cy="98" r="16" fill="var(--paper)" />
              <circle cx={x} cy="98" r="10" fill="var(--ink)" />
              <circle cx={x} cy="98" r="5" />
            </g>
          ))}
        </g>
        <path fill="var(--ink)" d="M245 81h11v3h-11z" />
        <path
          stroke="#b6c3ff"
          strokeWidth="3"
          d="M263 59l-15 15m22-15-15 15m-29-15-15 15"
        />
      </g>
    </svg>
  );
}
