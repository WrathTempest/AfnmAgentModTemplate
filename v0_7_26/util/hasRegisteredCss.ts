let hasRegisteredCss = false;
export const registerAnimationProperties = () => {
  if (!hasRegisteredCss) {
    hasRegisteredCss = true;
    try {
      CSS.registerProperty({
        name: '--angle',
        syntax: '<angle>',
        initialValue: '90deg',
        inherits: true,
      });
      CSS.registerProperty({
        name: '--gradX',
        syntax: '<percentage>',
        initialValue: '50%',
        inherits: true,
      });
      CSS.registerProperty({
        name: '--gradY',
        syntax: '<percentage>',
        initialValue: '0%',
        inherits: true,
      });
    } catch (error) {
      console.log(error);
    }
  }
};
