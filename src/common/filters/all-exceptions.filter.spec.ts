import { BadRequestException, NotFoundException, type ArgumentsHost } from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions.filter';

function mockHost(requestId = 'req-1') {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({
      getRequest: () => ({ headers: { 'x-request-id': requestId }, url: '/x', method: 'GET' }),
      getResponse: () => ({ status }),
    }),
  } as unknown as ArgumentsHost;
  return { host, status, json };
}

describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();

  it('maps HttpException to the error envelope', () => {
    const { host, status, json } = mockHost();
    filter.catch(new NotFoundException('Thing not found'), host);
    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      error: { code: 'NOT_FOUND', message: 'Thing not found', requestId: 'req-1' },
    });
  });

  it('exposes validation messages as details', () => {
    const { host, json } = mockHost();
    filter.catch(new BadRequestException(['email must be an email']), host);
    expect(json).toHaveBeenCalledWith({
      error: {
        code: 'BAD_REQUEST',
        message: 'Validation failed',
        details: ['email must be an email'],
        requestId: 'req-1',
      },
    });
  });

  it('hides internal error details', () => {
    const { host, status, json } = mockHost();
    jest.spyOn(filter['logger'], 'error').mockImplementation(() => undefined);
    filter.catch(new Error('db password leaked?'), host);
    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      error: { code: 'INTERNAL_ERROR', message: 'Internal server error', requestId: 'req-1' },
    });
  });
});
