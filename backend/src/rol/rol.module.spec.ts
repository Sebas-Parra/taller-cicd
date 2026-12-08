import { describe, it, expect } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RolModule } from './rol.module.js';
import { RolController } from './rol.controller.js';
import { RolService } from './rol.service.js';
import { Rol } from './entities/rol.entity.js';

describe('RolModule', () => {
  it('registra el controlador y el servicio con su repositorio', async () => {
    // El repositorio se sustituye para no abrir conexión con PostgreSQL.
    const module = await Test.createTestingModule({ imports: [RolModule] })
      .overrideProvider(getRepositoryToken(Rol))
      .useValue({})
      .compile();

    expect(module.get(RolController)).toBeInstanceOf(RolController);
    expect(module.get(RolService)).toBeInstanceOf(RolService);
  });
});
