import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import { JwtStrategy } from './jwt.strategy';
import { Usuario } from './entities/usuario.entity';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- los mocks deben aceptar cualquier valor simulado
type Fn = (...args: any[]) => any;

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let usuarios: { findOneBy: jest.Mock<Fn> };
  let db: { query: jest.Mock<Fn> };
  const payload = { sub: 'u1', username: 'ana_prueba' };

  beforeEach(() => {
    usuarios = { findOneBy: jest.fn<Fn>() };
    db = { query: jest.fn<Fn>().mockResolvedValue([{ nombre: 'LECTOR' }, { nombre: 'ADMINISTRADOR' }]) };
    const config = { getOrThrow: () => 'secreto-solo-de-pruebas' } as unknown as ConfigService;
    strategy = new JwtStrategy(config, usuarios as unknown as Repository<Usuario>, db as unknown as DataSource);
  });

  it('devuelve el usuario con sus roles actuales', async () => {
    usuarios.findOneBy.mockResolvedValue({ id_usuario: 'u1', username: 'ana_prueba', estado: true, correo_verificado: true });

    expect(await strategy.validate(payload)).toEqual({
      id_usuario: 'u1', username: 'ana_prueba', roles: ['LECTOR', 'ADMINISTRADOR'],
    });
    expect(db.query).toHaveBeenCalledWith(expect.stringContaining('usuario_rol'), ['u1']);
  });

  it.each([
    ['el usuario ya no existe', null],
    ['la cuenta fue desactivada', { id_usuario: 'u1', estado: false, correo_verificado: true }],
    ['el correo no está verificado', { id_usuario: 'u1', estado: true, correo_verificado: false }],
  ])('rechaza el token cuando %s', async (_caso, usuario) => {
    usuarios.findOneBy.mockResolvedValue(usuario);

    await expect(strategy.validate(payload)).rejects.toThrow(UnauthorizedException);
    expect(db.query).not.toHaveBeenCalled();
  });
});
