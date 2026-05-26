describe('x-for-of-unsupported', () => {
  test('documents current for-of support', async () => {
    const output = await compile('./x-for-of-unsupported.mate');

    expect(output).toContain('<li>${item}</li>');
    expect(output).toContain('this.items.map((item) => html`');
  });
});
