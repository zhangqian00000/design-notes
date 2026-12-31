(() => {
  const button = document.querySelector('.ab-toggle');
  const answers = [...document.querySelectorAll('details.ab-answer')];
  if (!button || !answers.length) return;
  const allOpen = () => answers.every(el => el.open);
  const refresh = () => {button.textContent = allOpen() ? '收起全部答案' : '展开全部答案';};
  answers.forEach(el => el.addEventListener('toggle', refresh));
  button.hidden = false;
  button.addEventListener('click', () => {
    const open = !allOpen();
    answers.forEach(el => {el.open = open;});
    refresh();
  });
})();
