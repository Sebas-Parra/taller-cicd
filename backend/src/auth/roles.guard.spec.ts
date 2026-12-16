import { describe, it, expect } from '@jest/globals';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

function contexto(permitidos: string[] | undefined, usuario?: { roles?: string[] }) {
  const reflector = { getAllAndOverride: () => permitidos } as unknown as Reflector;
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ user: usuario }) }),
  } as unknown as ExecutionContext;
  return { guard: new RolesGuard(reflector), context };
}

describe('RolesGuard', () => {
  it.each([
    ['la ruta no declara roles', undefined],
    ['la lista de roles está vacía', []],
  ])('permite el acceso cuando %s', (_caso, permitidos) => {
    const { guard, context } = contexto(permitidos);
    expect(guard.canActivate(context)).toBe(true);
  });

  it('permite al usuario que tiene uno de los roles', () => {
    const { guard, context } = contexto(['ADMINISTRADOR'], { roles: ['LECTOR', 'ADMINISTRADOR'] });
    expect(guard.canActivate(context)).toBe(true);
  });

  it.each([
    ['el usuario no tiene el rol', { roles: ['LECTOR'] }],
    ['el usuario no tiene roles', {}],
    ['no hay usuario autenticado', undefined],
  ])('responde 403 cuando %s', (_caso, usuario) => {
    const { guard, context } = contexto(['ADMINISTRADOR'], usuario);
    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });
});
