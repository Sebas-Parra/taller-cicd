import { probarControladorCrud } from '../../test/crud-controller.helper';
import { PersonaController } from './persona.controller';
import { PersonaService } from './persona.service';

probarControladorCrud({
  nombre: 'PersonaController',
  controlador: PersonaController,
  servicio: PersonaService,
  campoId: 'id_persona',
  dto: {
    nombres: 'Ana',
    apellidos: 'Perez',
    identificacion: 'PRUEBA-001',
    correo: 'ana.prueba@example.com',
    telefono: '0991234567',
  },
  cambios: { telefono: '0987654321' },
});
