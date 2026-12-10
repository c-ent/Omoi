// Twelve blank sticky notes using Omoi's exact 10 note colors, layered back-to-front
// with staggered entrance, occasional idle paper-breeze flaps, and hover peel.
const STICKY_NOTES = [
  { id: "teal-back", color: "teal", left: 39, top: 3, width: 30, rot: 3, z: 2, enterX: 8, enterRot: 6, flapDur: 13.5, flapDelay: 3.2, flapTilt: -1.1 },
  { id: "gray-left", color: "gray", left: 1, top: 38, width: 28, rot: 6, z: 2, enterX: -14, enterRot: -5, flapDur: 14.5, flapDelay: 7.4, flapTilt: 1.2 },
  { id: "orange-top", color: "orange", left: 6, top: 11, width: 29, rot: -5, z: 3, enterX: -12, enterRot: -7, flapDur: 11.5, flapDelay: 2.0, flapTilt: -1.3 },
  { id: "purple-top", color: "purple", left: 67, top: 5, width: 30, rot: 5, z: 4, enterX: 14, enterRot: 7, flapDur: 12.8, flapDelay: 5.8, flapTilt: 1.1 },
  { id: "green-center", color: "green", left: 37, top: 36, width: 29, rot: 2, z: 5, enterX: 4, enterRot: -4, flapDur: 15.0, flapDelay: 9.2, flapTilt: -1.0 },
  { id: "coral-mid", color: "red", left: 55, top: 22, width: 29, rot: -3, z: 6, enterX: 10, enterRot: 5, flapDur: 10.8, flapDelay: 4.1, flapTilt: 1.4 },
  { id: "yellow-top", color: "yellow", left: 27, top: 7, width: 30, rot: -2, z: 8, tape: true, enterX: -6, enterRot: -5, flapDur: 12.2, flapDelay: 6.6, flapTilt: -1.2 },
  { id: "pink-right", color: "pink", left: 66, top: 36, width: 30, rot: 4, z: 9, enterX: 12, enterRot: 6, flapDur: 11.2, flapDelay: 8.5, flapTilt: 1.3 },
  { id: "blue-front", color: "blue", left: 17, top: 34, width: 30, rot: -3, z: 10, tape: true, enterX: -10, enterRot: -6, flapDur: 10.4, flapDelay: 1.8, flapTilt: -1.3 },
  { id: "lime-bottom", color: "lime", left: 8, top: 64, width: 30, rot: 2, z: 11, enterX: -10, enterRot: 5, flapDur: 13.0, flapDelay: 10.2, flapTilt: 1.2 },
  { id: "purple-bottom", color: "purple", left: 36, top: 63, width: 30, rot: -2, z: 12, enterX: 0, enterRot: -5, flapDur: 11.8, flapDelay: 4.9, flapTilt: -1.1 },
  { id: "teal-bottom", color: "teal", left: 64, top: 61, width: 30, rot: -2, z: 13, enterX: 10, enterRot: 6, flapDur: 10.2, flapDelay: 7.9, flapTilt: 1.4 },
];

export default function HeroNotes() {
  return (
    <div
      className="home_sticky_stage"
      role="img"
      aria-label="A cluster of colorful empty sticky notes held with translucent tape"
    >
      {STICKY_NOTES.map((note, index) => (
        <div
          key={note.id}
          aria-hidden="true"
          className="home_sticky_slot"
          style={{
            left: `${note.left}%`,
            top: `${note.top}%`,
            width: `${note.width}%`,
            zIndex: note.z,
            "--rot": `${note.rot}deg`,
            "--enter-x": `${note.enterX}px`,
            "--enter-rot": `${note.enterRot}deg`,
            "--enter-delay": `${index * 48}ms`,
            "--flap-dur": `${note.flapDur}s`,
            "--flap-delay": `${note.flapDelay}s`,
            "--flap-tilt": `${note.flapTilt}deg`,
            "--hover-y": `${note.rot >= 0 ? -3 : 3}deg`,
          }}
        >
          <div className="home_sticky_flap">
            <div className={`home_sticky_note note_${note.color}`} />
          </div>
          {note.tape && <span className="home_sticky_tape" />}
        </div>
      ))}
    </div>
  );
}
