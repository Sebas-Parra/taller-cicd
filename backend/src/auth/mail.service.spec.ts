import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { MailService } from './mail.service';

jest.mock('nodemailer', () => ({ createTransport: jest.fn() }));

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- los mocks deben aceptar cualquier valor simulado
type Fn = (...args: any[]) => any;

describe('MailService', () => {
  const sendMail = jest.fn<Fn>().mockResolvedValue({});
  const createTransport = nodemailer.createTransport as unknown as jest.Mock<Fn>;

  beforeEach(() => {
    sendMail.mockClear();
    createTransport.mockReset().mockReturnValue({ sendMail });
  });

  it('envía el código usando el SMTP configurado', async () => {
    const valores: Record<string, string> = { SMTP_HOST: 'mailpit', SMTP_PORT: '2525' };
    const service = new MailService({ get: (clave: string) => valores[clave] } as unknown as ConfigService);

    await service.enviarCodigo('ana@example.test', '123456');

    expect(createTransport).toHaveBeenCalledWith({ host: 'mailpit', port: 2525, secure: false });
    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'ana@example.test',
      text: expect.stringContaining('Código: 123456'),
    }));
  });

  it('usa Mailpit local (127.0.0.1:1025) si no hay configuración', async () => {
    const service = new MailService({ get: () => undefined } as unknown as ConfigService);

    await service.enviarCodigo('ana@example.test', '123456');

    expect(createTransport).toHaveBeenCalledWith({ host: '127.0.0.1', port: 1025, secure: false });
  });
});
