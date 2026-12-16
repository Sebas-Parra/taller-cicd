import { probarControladorCrud } from '../../test/crud-controller.helper';
import { RolController } from './rol.controller';
import { RolService } from './rol.service';

probarControladorCrud({
  nombre: 'RolController',
  controlador: RolController,
  servicio: RolService,
  campoId: 'id_rol',
  dto: { nombre: 'Operador', descripcion: 'Rol para operadores del sistema' },
  cambios: { descripcion: 'Nueva descripción' },
});
