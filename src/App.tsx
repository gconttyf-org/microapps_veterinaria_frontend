import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppointmentsPage } from '@/features/appointments/components/AppointmentsPage';
import { AuthProvider } from '@/features/auth/components/AuthProvider';
import { LoginPage } from '@/features/auth/components/LoginPage';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { PublicOnlyRoute } from '@/features/auth/components/PublicOnlyRoute';
import { DashboardHomePage } from '@/features/dashboard/components/DashboardHomePage';
import { UsersPage } from '@/features/users/components/UsersPage';
import { AppLayout } from '@/shared/components/AppLayout';
import { ModulePlaceholderPage } from '@/shared/components/ModulePlaceholderPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardHomePage />} />
              <Route
                path="/clientes"
                element={
                  <ModulePlaceholderPage
                    title="Registro de clientes"
                    description="Alta de propietarios, teléfonos de contacto e historial."
                    icon="group_add"
                  />
                }
              />
              <Route
                path="/mascotas"
                element={
                  <ModulePlaceholderPage
                    title="Registro de mascotas"
                    description="Fichas clínicas, especie, raza, peso y vacunas."
                    icon="pets"
                  />
                }
              />
              <Route
                path="/horario"
                element={
                  <ModulePlaceholderPage
                    title="Horario de atención"
                    description="Configura turnos médicos, días festivos y disponibilidad por consultorio."
                    icon="schedule"
                  />
                }
              />
              <Route path="/citas" element={<AppointmentsPage />} />
              <Route
                path="/campanas"
                element={
                  <ModulePlaceholderPage
                    title="Creación de campañas"
                    description="Jornadas de vacunación, desparasitación y promociones preventivas."
                    icon="campaign"
                  />
                }
              />
              <Route
                path="/mensajes"
                element={
                  <ModulePlaceholderPage
                    title="Programación de mensajes"
                    description="Recordatorios automáticos de citas y vacunas para propietarios."
                    icon="chat"
                  />
                }
              />
              <Route path="/usuarios" element={<UsersPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
