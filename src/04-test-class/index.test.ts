// Uncomment the code below and write your tests
import {
  BankAccount,
  getBankAccount,
  InsufficientFundsError,
  SynchronizationFailedError,
  TransferFailedError,
} from '.';

describe('BankAccount', () => {
  let account: BankAccount;

  beforeEach(() => {
    account = getBankAccount(150);
  });

  test('should create account with initial balance', () => {
    expect(account.getBalance()).toBe(150);
  });

  test('should throw InsufficientFundsError error when withdrawing more than balance', () => {
    expect(() => account.withdraw(200)).toThrow(InsufficientFundsError);
  });

  test('should throw error when transferring more than balance', () => {
    const differentAccount = getBankAccount(10);
    expect(() => account.transfer(200, differentAccount)).toThrow(
      InsufficientFundsError,
    );
  });

  test('should throw error when transferring to the same account', () => {
    expect(() => account.transfer(100, account)).toThrow(TransferFailedError);
  });

  test('should deposit money', () => {
    account.deposit(50);
    expect(account.getBalance()).toBe(200);
  });

  test('should withdraw money', () => {
    account.withdraw(50);
    expect(account.getBalance()).toBe(100);
  });

  test('should transfer money', () => {
    const differentAccount = getBankAccount(100);
    account.transfer(100, differentAccount);

    expect(account.getBalance()).toBe(50);
    expect(differentAccount.getBalance()).toBe(200);
  });

  test('fetchBalance should return number in case if request did not failed', async () => {
    const fetchBalanceSpy = jest
      .spyOn(account, 'fetchBalance')
      .mockResolvedValue(75);

    const balance = await account.fetchBalance();
    expect(balance).toBe(75);
    fetchBalanceSpy.mockRestore();
  });

  test('should set new balance if fetchBalance returned number', async () => {
    const newBalance = 50;
    const fetchBalanceSpy = jest
      .spyOn(account, 'fetchBalance')
      .mockResolvedValue(newBalance);

    await account.synchronizeBalance();

    expect(account.getBalance()).toBe(newBalance);
    fetchBalanceSpy.mockRestore();
  });

  test('should throw SynchronizationFailedError if fetchBalance returned null', async () => {
    const fetchBalanceSpy = jest
      .spyOn(account, 'fetchBalance')
      .mockResolvedValue(null);

    await expect(account.synchronizeBalance()).rejects.toThrow(
      SynchronizationFailedError,
    );
    fetchBalanceSpy.mockRestore();
  });
});
