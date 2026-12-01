import { vi, describe, expect, it } from 'vitest';

const { bootstrapApplication } = vi.hoisted(() => ({ bootstrapApplication: vi.fn() }));
vi.mock('@angular/platform-browser', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@angular/platform-browser')>()),
  bootstrapApplication,
}));

describe('application entry point', () => {
  it('reports bootstrap failures instead of leaving an unhandled rejection', async () => {
    const failure = new Error('bootstrap failed');
    bootstrapApplication.mockRejectedValue(failure);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await import('./main');
    await Promise.resolve();

    expect(bootstrapApplication).toHaveBeenCalledOnce();
    expect(error).toHaveBeenCalledWith(failure);
    error.mockRestore();
  });
});
