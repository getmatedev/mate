describe('x-for-of-unsupported', () => {
  test('documents current for-of gap', async () => {
    const output = await compile('./x-for-of-unsupported.mate');

    expect(output).toContain('<li>${item}</li>');
    expect(output).not.toContain('this.items.map');
  });
});
