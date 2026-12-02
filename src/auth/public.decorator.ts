import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marca un controller o un endpoint como público: el guard de autenticación
 * lo deja pasar sin token. Se usa, por ejemplo, en /health.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
