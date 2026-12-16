import { describe, it, expect } from '@jest/globals';
import { getMetadataArgsStorage } from 'typeorm';
import { Usuario } from './usuario.entity';
import { UsuarioRol } from './usuario-rol.entity';
import { VerificacionUsuario } from './verificacion-usuario.entity';

const columnas = (entidad: object) => getMetadataArgsStorage().columns.filter((c) => c.target === entidad);
const tabla = (entidad: object) => getMetadataArgsStorage().tables.find((t) => t.target === entidad)?.name;

describe('Entidades de identidad', () => {
  it.each([
    [Usuario, 'usuario'],
    [UsuarioRol, 'usuario_rol'],
    [VerificacionUsuario, 'verificacion_usuario'],
  ])('%p se mapea a la tabla %s', (entidad, nombre) => {
    expect(tabla(entidad)).toBe(nombre);
  });

  it.each([Usuario, UsuarioRol, VerificacionUsuario])('%p asigna la fecha en PostgreSQL con CURRENT_TIMESTAMP', (entidad) => {
    const fechas = columnas(entidad).filter((c) => typeof c.options.default === 'function');
    expect(fechas.length).toBeGreaterThan(0);
    for (const columna of fechas) {
      expect((columna.options.default as () => string)()).toBe('CURRENT_TIMESTAMP');
    }
  });

  it('UsuarioRol impide asignar dos veces el mismo rol', () => {
    const unico = getMetadataArgsStorage().uniques.find((u) => u.target === UsuarioRol);
    expect(unico?.columns).toEqual(['id_usuario', 'id_rol']);
  });

  it('Usuario guarda solo el hash de la contraseña', () => {
    const nombres = columnas(Usuario).map((c) => c.propertyName);
    expect(nombres).toContain('password_hash');
    expect(nombres).not.toContain('password');
  });
});
