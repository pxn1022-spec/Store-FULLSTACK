import { validate } from 'class-validator';
import { CreateUserDto } from './create-user.dto';

const validUser = {
  username: 'storeuser',
  email: 'user@example.com',
  password: 'StrongPass1!',
  full_name: 'Store User',
  phone: '0912345678',
  gender: 'Male',
  birthday: '1995-05-20',
};

describe('CreateUserDto', () => {
  it('rejects passwords without lowercase, uppercase, number, and special characters', async () => {
    const dto = Object.assign(new CreateUserDto(), {
      ...validUser,
      password: 'alllowercase1',
    });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property)).toContain('password');
  });

  it.each(['123456789', '1234567890123', '09123abc78', '+84912345678'])(
    'rejects phone number %s',
    async (phone) => {
      const dto = Object.assign(new CreateUserDto(), { ...validUser, phone });

      const errors = await validate(dto);

      expect(errors.map(({ property }) => property)).toContain('phone');
    },
  );

  it.each(['0912345678', '091234567890'])(
    'accepts a phone number with 10 to 12 digits: %s',
    async (phone) => {
      const dto = Object.assign(new CreateUserDto(), { ...validUser, phone });

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    },
  );
});
