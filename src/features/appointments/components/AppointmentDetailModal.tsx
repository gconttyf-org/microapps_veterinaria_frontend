import { useState } from 'react';
import type {
  AppointmentItem,
  AppointmentStatus,
} from '@/features/appointments/types/appointment.types';
import { Alert } from '@/shared/components/Alert';
import { Badge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { Modal } from '@/shared/components/Modal';
import { getApiErrorMessage } from '@/shared/types/api.types';

export interface AppointmentDetailModalProps {
  appointment: AppointmentItem | null;
  onClose: () => void;
  onUpdateStatus: (
    appointmentId: number | string,
    estado: AppointmentStatus
  ) => Promise<void>;
}

const STATUS_ACTIONS: readonly {
  status: AppointmentStatus;
  label: string;
  variant: 'primary' | 'secondary' | 'danger';
}[] = [
  { status: 'confirmada', label: 'Confirmar cita', variant: 'secondary' },
  { status: 'en_curso', label: 'Iniciar atención', variant: 'primary' },
  { status: 'completada', label: 'Marcar completada', variant: 'primary' },
  { status: 'cancelada', label: 'Cancelar cita', variant: 'danger' },
];

export function AppointmentDetailModal({
  appointment,
  onClose,
  onUpdateStatus,
}: AppointmentDetailModalProps) {
  const [updatingStatus, setUpdatingStatus] = useState<AppointmentStatus | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    setError(null);
    setUpdatingStatus(null);
    onClose();
  };

  const handleStatusChange = async (nextStatus: AppointmentStatus) => {
    if (!appointment) {
      return;
    }

    setUpdatingStatus(nextStatus);
    setError(null);

    try {
      await onUpdateStatus(appointment.id, nextStatus);
      handleClose();
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(err, 'No se pudo actualizar el estado de la cita.')
      );
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
    <Modal
      isOpen={appointment !== null}
      onClose={handleClose}
      title={appointment ? `Ficha de cita · ${appointment.petName}` : 'Detalle'}
      description={
        appointment
          ? `${appointment.fecha || 'Fecha sin definir'} · ${appointment.hora}`
          : undefined
      }
    >
      {appointment ? (
        <div className="flex flex-col gap-gutter-md">
          {error ? (
            <Alert variant="error" title="Error al actualizar">
              {error}
            </Alert>
          ) : null}

          <div className="flex items-center justify-between gap-gutter-sm rounded-md bg-light-surface-container-low px-gutter-md py-3">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Estado actual
            </span>
            <Badge variant={appointment.badgeVariant}>
              {appointment.badgeLabel}
            </Badge>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <dt className="font-label text-label-md text-light-on-surface-variant">
                Mascota
              </dt>
              <dd className="text-title-md text-light-on-surface">
                {appointment.petName}
              </dd>
              <dd className="text-body-sm text-light-on-surface-variant">
                {appointment.petDetails}
              </dd>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <dt className="font-label text-label-md text-light-on-surface-variant">
                Propietario
              </dt>
              <dd className="font-body text-body-md text-light-on-surface">
                {appointment.ownerName}
              </dd>
            </div>

            <div className="flex flex-col gap-gutter-xs sm:col-span-2">
              <dt className="font-label text-label-md text-light-on-surface-variant">
                Motivo de consulta
              </dt>
              <dd className="font-body text-body-md text-light-on-surface">
                {appointment.reason}
              </dd>
            </div>

            {appointment.notes ? (
              <div className="flex flex-col gap-gutter-xs sm:col-span-2">
                <dt className="font-label text-label-md text-light-on-surface-variant">
                  Notas clínicas
                </dt>
                <dd className="font-body text-body-sm text-light-on-surface-variant">
                  {appointment.notes}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-outline-variant/50">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Actualizar estado
            </span>
            <div className="flex flex-wrap gap-gutter-sm">
              {STATUS_ACTIONS.filter(
                (action) => action.status !== appointment.estado
              ).map((action) => (
                <Button
                  key={action.status}
                  variant={action.variant}
                  isLoading={updatingStatus === action.status}
                  disabled={updatingStatus !== null}
                  onClick={() => void handleStatusChange(action.status)}
                  className="px-gutter-md py-2 min-h-[40px] text-label-md"
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
