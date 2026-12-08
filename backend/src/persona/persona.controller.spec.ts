import { probarControladorCrud } from '../../test/crud-controller.helper.js';
import { PersonaController } from './persona.controller.js';
import { PersonaService } from './persona.service.js';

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
