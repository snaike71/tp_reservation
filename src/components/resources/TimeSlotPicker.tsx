import { TimeSlot } from '../../types';
import './TimeSlotPicker.css';

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedStart?: string;
  onSelect: (slot: { start: string; end: string }) => void;
}

export function TimeSlotPicker({ slots, selectedStart, onSelect }: TimeSlotPickerProps) {
  return (
    <div className="time-slot-picker">
      <div className="time-slot-picker__grid">
        {slots.map((slot) => (
          <button
            key={slot.start}
            type="button"
            className={`time-slot-picker__slot ${
              slot.available ? 'available' : 'unavailable'
            } ${selectedStart === slot.start ? 'selected' : ''}`}
            disabled={!slot.available}
            onClick={() => slot.available && onSelect({ start: slot.start, end: slot.end })}
          >
            <span className="time-slot-picker__time">{slot.start}</span>
            {!slot.available && slot.reservedBy && (
              <span className="time-slot-picker__reserved">Réservé</span>
            )}
          </button>
        ))}
      </div>
      <div className="time-slot-picker__legend">
        <div className="time-slot-picker__legend-item">
          <span className="time-slot-picker__dot available"></span>
          <span>Disponible</span>
        </div>
        <div className="time-slot-picker__legend-item">
          <span className="time-slot-picker__dot unavailable"></span>
          <span>Réservé</span>
        </div>
      </div>
    </div>
  );
}
