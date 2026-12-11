import loginClinicShowcaseImg from '@/assets/login-clinic-showcase.jpg';

export function LoginShowcase() {
  return (
    <aside
      aria-label="Resumen de gestión clínica"
      className="hidden lg:flex lg:col-span-6 p-gutter-lg bg-light-surface"
    >
      <div className="relative flex-1 min-h-full w-full rounded-xl overflow-hidden bg-light-primary-container">
        <img
          src={loginClinicShowcaseImg}
          alt="Veterinaria atendiendo a un perro golden retriever en consultorio luminoso"
          className="absolute inset-0 h-full w-full object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-gutter-xl">
          <div className="max-w-md flex flex-col gap-gutter-sm">
            <span className="inline-flex w-fit items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-accent-container text-on-accent-container font-label text-label-md">
              Gestión clínica integral
            </span>
            <h2 className="font-headline text-headline-md text-light-on-primary text-balance">
              Agenda, pacientes y recordatorios en un solo lugar.
            </h2>
            <p className="font-body text-body-md text-light-on-primary/90 text-pretty">
              Organiza el horario de atención, registra nuevas mascotas y
              programa mensajes preventivos para cada propietario.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
