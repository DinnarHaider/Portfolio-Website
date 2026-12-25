import type { Collection } from "@/lib/schema";

// Keep the hatched lines in a single path so the plates remain light on the DOM.
function hatch(count: number, line: (i: number) => string) {
  return Array.from({ length: count }, (_, i) => line(i)).join(" ");
}

function Compass() {
  return (
    <>
      <g strokeWidth=".65">
        <path
          d="M13 138H319M166 4V168M37 156L288 36M66 24L266 154"
          strokeDasharray="5 3 1 3"
        />
        <circle cx="114" cy="114" r="53" />
        <circle cx="114" cy="114" r="49" />
        <path d="M114 61L68 140H160ZM114 167L68 88H160ZM114 61V167M65 114H163" />
        <path d="M114 114A104 104 0 0 1 269 156M92 48Q166 106 242 48" />
        <path
          d={hatch(
            37,
            (i) =>
              "M" +
              (101 + i * 3.6).toFixed(1) +
              " " +
              (59 + (0.68 * i * (36 - i)) / 10).toFixed(1) +
              "l-1 4",
          )}
        />
      </g>
      <path
        strokeWidth="2"
        d="M163 9H169V28H163ZM157 32L103 140L102 151L112 141L165 40M175 32L229 140L230 151L220 141L167 40M156 56H176M140 82H192M140 85H192M163 77H169V90H163Z"
      />
      <path
        strokeWidth="3"
        d="M160 39L108 143M170 38L225 144M135 78V89M197 78V89"
      />
      <circle cx="166" cy="33" r="11" strokeWidth="3" />
      <circle cx="166" cy="33" r="6" />
      <path d="M163 36L169 30M167 9V22M117 120L124 123M215 120L208 123M85 153H127M215 153H254" />
    </>
  );
}

function Book() {
  return (
    <>
      {[-1, 1].map((side) => (
        <g key={side} transform={"translate(166 0) scale(" + side + " 1)"}>
          <path
            strokeWidth="2"
            d="M0 53Q30 22 100 34L136 128Q44 121 0 146M102 39L115 45L149 134Q50 130 9 152H0M149 134V141Q57 135 11 157H0"
          />
          <path d="M0 53Q46 32 104 42M0 53Q32 14 90 22L92 32M0 53Q32 19 96 29L98 33M7 53L7 140M0 53V146M12 142Q54 124 136 130" />
          <path
            strokeWidth=".85"
            d={hatch(
              15,
              (i) =>
                "M" +
                (14 + i * 0.46).toFixed(1) +
                " " +
                (57 + i * 5) +
                "q23 -12 " +
                (68 + i * 1.7).toFixed(1) +
                " -10",
            )}
          />
          <path
            d={hatch(
              33,
              (i) =>
                "M" +
                (14 + i * 4) +
                " " +
                (150 - 0.96 * i + 0.015 * i * i).toFixed(1) +
                "l-2 -4",
            )}
          />
          <path
            strokeWidth=".65"
            d="M26 157l105 -6M61 157l81 -10M98 156l53 -9M130 156l26 -7"
          />
        </g>
      ))}
      <path
        fill="currentColor"
        d="M164 56Q158 112 147 169L156 164L162 170L167 54Z"
      />
    </>
  );
}

function Quill() {
  return (
    <>
      <g transform="translate(139 125) rotate(43)">
        <path
          strokeWidth="1.6"
          d="M0 32Q-4 -80 8 -163Q-24 -128 -24 -78L-14 -90L-24 -70Q-23 -48 -18 -39L-13 -50L-15 -32L-2 -10M8 -163Q27 -139 25 -106L16 -98L25 -102Q24 -68 16 -52L10 -46L17 -48Q12 -24 0 -11"
        />
        <path
          d={hatch(45, (i) => {
            const x = Math.round(Math.sin((i * Math.PI) / 46) ** 0.65 * 19);
            return (
              "M" +
              (6 - i * 0.16).toFixed(1) +
              " " +
              (-149 + i * 3) +
              "l" +
              (-x - 3) +
              " -12m" +
              (x + 3) +
              " 12l" +
              (x + 1) +
              " -10"
            );
          })}
        />
        <path d="M0 13Q-2 -85 8 -157" strokeWidth="2" />
      </g>
      <path
        strokeWidth="2"
        d="M88 115H128V122H88ZM94 122C94 137 73 123 73 154Q108 160 143 154C143 123 122 137 122 122M77 140H139M80 135H136M92 119H126"
      />
      <path
        strokeWidth="1.5"
        d={hatch(20, (i) => "M" + (76 + i * 3.3).toFixed(1) + " 152l3 -10")}
      />
      <path d="M44 158H210M60 162H161M151 145Q189 122 167 142T203 141T221 146Q215 153 266 140" />
    </>
  );
}

function Mountains() {
  return (
    <>
      <circle cx="166" cy="84" r="73" />
      <circle cx="166" cy="84" r="69" strokeWidth=".6" />
      <circle cx="165" cy="63" r="18" />
      <path
        strokeWidth=".65"
        d={hatch(40, (i) => {
          const a = (i * Math.PI) / 40;
          return (
            "M" +
            Math.round(165 + 22 * Math.cos(a)) +
            " " +
            Math.round(63 - 22 * Math.sin(a)) +
            "l" +
            Math.round((i % 2 ? 16 : 21) * Math.cos(a)) +
            " " +
            Math.round(-(i % 2 ? 16 : 21) * Math.sin(a))
          );
        })}
      />
      <path d="M42 124L84 95L96 101L136 59L169 95L194 73L255 122M136 59L120 92L135 82L121 107M135 82L144 89L136 59M169 95L145 116M194 73L187 98L173 112M73 124L103 111L141 124L199 100L244 124" />
      <path
        d={hatch(
          24,
          (i) =>
            "M" +
            (136 + i) +
            " " +
            (62 + i * 1.08).toFixed(1) +
            "l" +
            Math.floor(i / 3) +
            " " +
            (13 + (i % 6)),
        )}
      />
      <path
        d={hatch(
          12,
          (i) =>
            "M" + (34 + i * 7) + " " + (125 + i * 2) + "h" + (264 - i * 14),
        )}
        strokeDasharray="16 3 8 2 38 6"
      />
      {[52, 70, 83, 245, 263, 277].map((x, i) => (
        <g
          key={x}
          transform={
            "translate(" +
            x +
            " 127) scale(" +
            [0.68, 1, 0.5, 0.72, 1.1, 0.48][i] +
            ")"
          }
        >
          <path d="M0 0V-68" strokeWidth="2" />
          <path
            fill="currentColor"
            d={hatch(
              12,
              (j) =>
                "M0 " +
                (-72 + j * 5) +
                "l" +
                (4 + j) +
                " " +
                (10 + (j % 3)) +
                "l-" +
                (4 + j) +
                " -4l-" +
                (4 + j) +
                " 5Z",
            )}
          />
        </g>
      ))}
    </>
  );
}

export function Engraving({ section }: { section: Collection | "about" }) {
  return (
    <svg
      aria-hidden="true"
      className={section === "about" ? "landscape" : "bookplate"}
      viewBox="0 0 332 180"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {section === "projects" ? (
        <Compass />
      ) : section === "writing" ? (
        <Quill />
      ) : section === "learn" ? (
        <Book />
      ) : (
        <Mountains />
      )}
    </svg>
  );
}
