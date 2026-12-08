import { describe, it, expect } from '@jest/globals';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreatePersonaDto } from './create-persona.dto.js';
import { UpdatePersonaDto } from './update-persona.dto.js';

const valido = {
  nombres: 'Ana',
  apellidos: 'Perez',
  identificacion: 'PRUEBA-001',
  correo: 'ana.prueba@example.com',
  telefono: '0991234567',
};

async function camposConError(clase: new () => object, datos: object) {
  const errores = await validate(plainToInstance(clase, datos));
  return errores.map((e) => e.property);
}

describe('CreatePersonaDto', () => {
  it('acepta datos válidos', async () => {
    expect(await camposConError(CreatePersonaDto, valido)).toEqual([]);
  });

  it('acepta una persona sin teléfono (opcional)', async () => {
    expect(await camposConError(CreatePersonaDto, { ...valido, telefono: undefined })).toEqual([]);
  });

  it('rechaza un correo inválido', async () => {
    const campos = await camposConError(CreatePersonaDto, { ...valido, correo: 'correo-invalido' });
    expect(campos).toEqual(['correo']);
  });

  it('rechaza campos obligatorios vacíos', async () => {
    const campos = await camposConError(CreatePersonaDto, {});
    expect(campos).toEqual(expect.arrayContaining(['nombres', 'apellidos', 'identificacion', 'correo']));
  });

  it('rechaza textos que superan la longitud máxima', async () => {
    const campos = await camposConError(CreatePersonaDto, {
      ...valido,
      nombres: 'a'.repeat(101),
      identificacion: '1'.repeat(21),
    });
    expect(campos).toEqual(expect.arrayContaining(['nombres', 'identificacion']));
  });
});

describe('UpdatePersonaDto', () => {
  it('permite actualizar un solo campo', async () => {
    expect(await camposConError(UpdatePersonaDto, { telefono: '0987654321' })).toEqual([]);
  });

  it('mantiene las reglas del DTO de creación', async () => {
    expect(await camposConError(UpdatePersonaDto, { correo: 'correo-invalido' })).toEqual(['correo']);
  });
});
