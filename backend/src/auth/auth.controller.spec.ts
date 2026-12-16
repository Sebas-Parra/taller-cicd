import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- los mocks deben aceptar cualquier valor simulado
type Fn = (...args: any[]) => any;

describe('AuthController', () => {
  let controller: AuthController;
  let service: Record<'registrar' | 'verificar' | 'reenviar' | 'login' | 'listarUsuarios', jest.Mock<Fn>>;

  beforeEach(async () => {
    service = {
      registrar: jest.fn<Fn>().mockResolvedValue({ id_usuario: 'u1' }),
      verificar: jest.fn<Fn>().mockResolvedValue({ mensaje: 'ok' }),
      reenviar: jest.fn<Fn>().mockResolvedValue({ mensaje: 'ok' }),
      login: jest.fn<Fn>().mockResolvedValue({ access_token: 't' }),
      listarUsuarios: jest.fn<Fn>().mockResolvedValue([]),
    };
    const module = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: service }],
    }).compile();
    controller = module.get(AuthController);
  });

  it('POST /auth/registro delega en registrar', async () => {
    const dto = { nombres: 'Ana', apellidos: 'P', identificacion: 'X', correo: 'a@b.c', username: 'ana_p', password: 'ClaveSegura2026!' };
    expect(await controller.registro(dto)).toEqual({ id_usuario: 'u1' });
    expect(service.registrar).toHaveBeenCalledWith(dto);
  });

  it('POST /auth/verificar delega en verificar', async () => {
    await controller.verificar({ username: 'ana_p', codigo: '123456' });
    expect(service.verificar).toHaveBeenCalledWith({ username: 'ana_p', codigo: '123456' });
  });

  it('POST /auth/reenviar envía solo el username', async () => {
    await controller.reenviar({ username: 'ana_p' });
    expect(service.reenviar).toHaveBeenCalledWith('ana_p');
  });

  it('POST /auth/login devuelve el token', async () => {
    expect(await controller.login({ username: 'ana_p', password: 'x' })).toEqual({ access_token: 't' });
  });

  it('GET /auth/perfil devuelve el usuario del token', () => {
    const user = { id_usuario: 'u1', roles: ['LECTOR'] };
    expect(controller.perfil({ user })).toBe(user);
  });

  it('GET /auth/admin/usuarios lista mediante el servicio', async () => {
    await controller.usuarios();
    expect(service.listarUsuarios).toHaveBeenCalledTimes(1);
  });
});
