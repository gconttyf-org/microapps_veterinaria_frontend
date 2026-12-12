import { useEffect, useState, type FormEvent } from 'react';
import type {
  CreateAppointmentPayload,
  PetSelectOption,
} from '@/features/appointments/types/appointment.types';
import { cn } from '@/lib/utils';
import { Alert } from '@/shared/components/Alert';
import { Button } from '@/shared/components/Button';
import { Input } from '@/shared/components/Input';
import { Modal } from '@/shared/components/Modal';
import { getApiErrorMessage } from '@/shared/types/api.types';
import { getLocalIsoDate } from '@/shared/utils/dateFormat';

export interface NewAppointmentModalProps {
  isOpen: boolean;
  pets: readonly PetSelectOption[];
  onClose: () => void;
  onCreate: (payload: CreateAppointmentPayload) => Promise<void>;
  onLoadAvailability: (fecha: string) => Promise<string[]>;
}

interface AvailabilityState {
  dateKey: string | null;
  slots: readonly string[];
  error: string | null;
}

export function NewAppointmentModal({
  isOpen,
  pets,
  onClose,
  onCreate,
  onLoadAvailability,
}: NewAppointmentModalProps) {
  const [mascotaId, setMascotaId] = useState('');
  const [fecha, setFecha] = useState(() => getLocalIsoDate());
  const [hora, setHora] = useState('');
  const [motivo, setMotivo] = useState('');
  const [notas, setNotas] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [availability, setAvailability] = useState<AvailabilityState>({
    dateKey: null,
    slots: [],
    error: null,
  });

  const activeDateKey = isOpen && fecha ? fecha : null;

  useEffect(() => {
    if (!activeDateKey) {
      return;
    }

    let cancelled = false;

    onLoadAvailability(activeDateKey)
      .then((slots) => {
        if (cancelled) {
          return;
        }
        setAvailability({
          dateKey: activeDateKey,
          slots,
          error: null,
        });
      })
      .catch(() => {
        if (cancelled) {
          return;
        }
        setAvailability({
          dateKey: activeDateKey,
          slots: [],
          error: 'No se pudieron consultar los horarios libres para esta fecha.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [activeDateKey, onLoadAvailability]);

  const isLoadingSlots =
    activeDateKey !== null && availability.dateKey !== activeDateKey;

  const handleClose = () => {
    setFormError(null);
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsedPetId = Number(mascotaId);
    if (!Number.isInteger(parsedPetId) || parsedPetId <= 0) {
      setFormError('Selecciona una mascota registrada para reservar la cita.');
      return;
    }

    if (!fecha) {
      setFormError('Selecciona la fecha de la cita.');
      return;
    }

    if (!hora.trim()) {
      setFormError('Selecciona o ingresa una hora válida (HH:mm).');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateAppointmentPayload = {
        mascotaId: parsedPetId,
        fecha,
        hora: hora.trim(),
        ...(motivo.trim() ? { motivo: motivo.trim() } : {}),
        ...(notas.trim() ? { notas: notas.trim() } : {}),
      };
      await onCreate(payload);
      setMascotaId('');
      setHora('');
      setMotivo('');
      setNotas('');
      onClose();
    } catch (err: unknown) {
      setFormError(
        getApiErrorMessage(err, 'No se pudo registrar la nueva cita.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nueva cita veterinaria"
      description="Completa los datos para reservar un espacio en la agenda clínica."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
        {formError ? (
          <Alert variant="error" title="No se pudo crear la cita">
            {formError}
          </Alert>
        ) : null}

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="new-appointment-pet"
            className="font-label text-label-md text-light-on-surface"
          >
            Mascota
          </label>
          <select
            id="new-appointment-pet"
            value={mascotaId}
            onChange={(event) => {
              setMascotaId(event.target.value);
              setFormError(null);
            }}
            disabled={isSubmitting || pets.length === 0}
            required
            className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change disabled:bg-light-surface-container-low disabled:text-light-on-surface-variant"
          >
            <option value="">
              {pets.length === 0
                ? 'No hay mascotas registradas'
                : 'Selecciona una mascota'}
            </option>
            {pets.map((pet) => (
              <option key={pet.id} value={pet.id}>
                {pet.nombre}
                {pet.especie ? ` (${pet.especie})` : ''}
                {pet.ownerName ? ` — ${pet.ownerName}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <Input
            id="new-appointment-date"
            type="date"
            label="Fecha"
            value={fecha}
            onChange={(event) => {
              setFecha(event.target.value);
              setHora('');
              setFormError(null);
            }}
            disabled={isSubmitting}
            required
          />

          <Input
            id="new-appointment-time"
            type="time"
            label="Hora"
            value={hora}
            onChange={(event) => {
              setHora(event.target.value);
              setFormError(null);
            }}
            disabled={isSubmitting}
            required
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Horarios disponibles
          </span>
          {isLoadingSlots ? (
            <div className="flex flex-wrap gap-gutter-xs">
              <span className="h-8 w-16 rounded-full bg-light-surface-container animate-pulse" />
              <span className="h-8 w-16 rounded-full bg-light-surface-container animate-pulse" />
              <span className="h-8 w-16 rounded-full bg-light-surface-container animate-pulse" />
            </div>
          ) : availability.slots.length > 0 ? (
            <div className="flex flex-wrap gap-gutter-xs">
              {availability.slots.map((slot) => {
                const selected = hora === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      setHora(slot);
                      setFormError(null);
                    }}
                    className={cn(
                      'px-3 py-1.5 rounded-full font-mono text-mono-md tabular-nums cursor-pointer transition-colors duration-state-change',
                      selected
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container hover:text-light-on-secondary-container'
                    )}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-body-sm text-light-on-surface-variant">
              {availability.error ??
                'Puedes seleccionar una hora manualmente en el campo superior.'}
            </p>
          )}
        </div>

        <Input
          id="new-appointment-reason"
          type="text"
          label="Motivo de consulta"
          placeholder="Ej. Vacuna anual, control post-operatorio"
          value={motivo}
          onChange={(event) => setMotivo(event.target.value)}
          disabled={isSubmitting}
        />

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="new-appointment-notes"
            className="font-label text-label-md text-light-on-surface"
          >
            Notas adicionales (opcional)
          </label>
          <textarea
            id="new-appointment-notes"
            rows={3}
            value={notas}
            onChange={(event) => setNotas(event.target.value)}
            placeholder="Observaciones relevantes para la atención"
            disabled={isSubmitting}
            className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change disabled:bg-light-surface-container-low"
          />
        </div>

        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/50">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            loadingText="Guardando cita..."
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              event_available
            </span>
            <span>Reservar cita</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
