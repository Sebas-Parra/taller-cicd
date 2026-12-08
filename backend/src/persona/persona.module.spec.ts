import { describe, it, expect } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PersonaModule } from './persona.module.js';
import { PersonaController } from './persona.controller.js';
import { PersonaService } from './persona.service.js';
import { Persona } from './entities/persona.entity.js';

describe('PersonaModule', () => {
  it('registra el controlador y el servicio con su repositorio', async () => {
    // El repositorio se sustituye para no abrir conexión con PostgreSQL.
    const module = await Test.createTestingModule({ imports: [PersonaModule] })
      .overrideProvider(getRepositoryToken(Persona))
      .useValue({})
      .compile();

    expect(module.get(PersonaController)).toBeInstanceOf(PersonaController);
    expect(module.get(PersonaService)).toBeInstanceOf(PersonaService);
  });
});
