import SvgIcon from "@/components/SvgIcon.vue";

export default (app) => {
  const req = require.context("../assets/svg", false, /\.svg$/);
  const requireAll = (requireContext) =>
    requireContext.keys().map(requireContext);
  requireAll(req);
  app.component("svg-icon", SvgIcon);
};
