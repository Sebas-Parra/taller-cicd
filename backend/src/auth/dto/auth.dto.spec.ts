import { describe, it, expect } from '@jest/globals';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { LoginDto } from './login.dto';
import { ReenviarDto } from './reenviar.dto';
import { RegistroDto } from './registro.dto';
import { VerificarDto } from './verificar.dto';

async function camposConError(clase: new () => object, datos: object) {
  const errores = await validate(plainToInstance(clase, datos));
  return errores.map((e) => e.property);
}

const registro = {
  nombres: 'Ana', apellidos: 'Prueba', identificacion: 'L04-001',
  correo: 'ana@example.test', username: 'ana_prueba', password: 'ClaveSegura2026!',
};

describe('DTO de autenticación', () => {
  it('RegistroDto acepta datos válidos y teléfono opcional', async () => {
    expect(await camposConError(RegistroDto, registro)).toEqual([]);
    expect(await camposConError(RegistroDto, { ...registro, telefono: '0991234567' })).toEqual([]);
  });

  it('RegistroDto rechaza correo inválido, username con espacios y contraseña corta', async () => {
    const campos = await camposConError(RegistroDto, {
      ...registro, correo: 'no-es-correo', username: 'ana prueba', password: 'corta',
    });
    expect(campos).toEqual(expect.arrayContaining(['correo', 'username', 'password']));
  });

  it('RegistroDto limita la contraseña a 72 caracteres (máximo de bcrypt)', async () => {
    expect(await camposConError(RegistroDto, { ...registro, password: 'a'.repeat(73) })).toEqual(['password']);
  });

  it('LoginDto valida username y contraseña', async () => {
    expect(await camposConError(LoginDto, { username: 'ana_prueba', password: 'x' })).toEqual([]);
    expect(await camposConError(LoginDto, { username: 'ab', password: 123 })).toEqual(['username', 'password']);
  });

  it('VerificarDto exige un código de exactamente 6 dígitos', async () => {
    expect(await camposConError(VerificarDto, { username: 'ana_prueba', codigo: '012345' })).toEqual([]);
    expect(await camposConError(VerificarDto, { username: 'ana_prueba', codigo: '12345a' })).toEqual(['codigo']);
  });

  it('ReenviarDto valida el formato del username', async () => {
    expect(await camposConError(ReenviarDto, { username: 'ana_prueba' })).toEqual([]);
    expect(await camposConError(ReenviarDto, { username: "ana'; DROP" })).toEqual(['username']);
  });
});
