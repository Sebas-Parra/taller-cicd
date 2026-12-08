import { describe, it, expect } from '@jest/globals';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateRolDto } from './create-rol.dto.js';
import { UpdateRolDto } from './update-rol.dto.js';

const valido = { nombre: 'Operador', descripcion: 'Rol para operadores del sistema' };

async function camposConError(clase: new () => object, datos: object) {
  const errores = await validate(plainToInstance(clase, datos));
  return errores.map((e) => e.property);
}

describe('CreateRolDto', () => {
  it('acepta datos válidos', async () => {
    expect(await camposConError(CreateRolDto, valido)).toEqual([]);
  });

  it('rechaza campos obligatorios vacíos', async () => {
    const campos = await camposConError(CreateRolDto, { nombre: '', descripcion: '' });
    expect(campos).toEqual(['nombre', 'descripcion']);
  });

  it('rechaza un nombre de más de 50 caracteres', async () => {
    const campos = await camposConError(CreateRolDto, { ...valido, nombre: 'a'.repeat(51) });
    expect(campos).toEqual(['nombre']);
  });

  it('rechaza valores que no son texto', async () => {
    const campos = await camposConError(CreateRolDto, { ...valido, descripcion: 123 });
    expect(campos).toEqual(['descripcion']);
  });
});

describe('UpdateRolDto', () => {
  it('permite actualizar un solo campo', async () => {
    expect(await camposConError(UpdateRolDto, { descripcion: 'Nueva descripción' })).toEqual([]);
  });

  it('mantiene las reglas del DTO de creación', async () => {
    expect(await camposConError(UpdateRolDto, { nombre: 'a'.repeat(51) })).toEqual(['nombre']);
  });
});
