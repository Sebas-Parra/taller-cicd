import { describe, beforeEach, it, expect } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let controller: AppController;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    controller = module.get(AppController);
  });

  it('GET / responde el saludo del servicio', () => {
    expect(controller.getHello()).toBe('Hello World!');
  });
});
