describe('x-for-of', () => {
  test('compiles for-of block to lit map rendering', async () => {
    const output = await compile('./x-for-of.mate');

    expect(output).toContain('this.items.map((item) => html`');
    expect(output).toContain('<li>${item}</li>');
  });
});
