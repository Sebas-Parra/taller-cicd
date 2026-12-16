import { describe, beforeAll, afterAll, it, expect } from '@jest/globals';
import { Global, Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AuthModule } from './auth.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { Usuario } from './entities/usuario.entity';
import { UsuarioRol } from './entities/usuario-rol.entity';
import { VerificacionUsuario } from './entities/verificacion-usuario.entity';

// Sustituye la conexión real: el módulo se arma sin PostgreSQL.
@Global()
@Module({ providers: [{ provide: DataSource, useValue: {} }], exports: [DataSource] })
class DataSourceSimulado {}

describe('AuthModule', () => {
  let module: TestingModule;
  const entorno = { ...process.env };

  beforeAll(async () => {
    process.env.JWT_SECRET = 'secreto-solo-de-pruebas-con-longitud-suficiente';
    process.env.OTP_PEPPER = 'pepper-solo-de-pruebas';
    let builder = Test.createTestingModule({ imports: [DataSourceSimulado, AuthModule] });
    for (const entidad of [Usuario, UsuarioRol, VerificacionUsuario]) {
      builder = builder.overrideProvider(getRepositoryToken(entidad)).useValue({});
    }
    module = await builder.compile();
  });

  afterAll(() => {
    process.env = entorno;
  });

  it('registra controlador, servicio y estrategia JWT', () => {
    expect(module.get(AuthController)).toBeInstanceOf(AuthController);
    expect(module.get(AuthService)).toBeInstanceOf(AuthService);
    expect(module.get(JwtStrategy)).toBeInstanceOf(JwtStrategy);
  });

  it('firma tokens con JWT_SECRET y vencimiento de 30 minutos', async () => {
    const jwt = module.get(JwtService);
    const token = await jwt.signAsync({ sub: 'u1' });
    const datos = jwt.verify<{ sub: string; iat: number; exp: number }>(token, { secret: process.env.JWT_SECRET });

    expect(datos.sub).toBe('u1');
    expect(datos.exp - datos.iat).toBe(1800);
  });
});
