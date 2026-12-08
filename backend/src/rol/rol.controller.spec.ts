import { probarControladorCrud } from '../../test/crud-controller.helper.js';
import { RolController } from './rol.controller.js';
import { RolService } from './rol.service.js';

probarControladorCrud({
  nombre: 'RolController',
  controlador: RolController,
  servicio: RolService,
  campoId: 'id_rol',
  dto: { nombre: 'Operador', descripcion: 'Rol para operadores del sistema' },
  cambios: { descripcion: 'Nueva descripción' },
});
