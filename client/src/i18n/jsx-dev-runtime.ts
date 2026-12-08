import {jsxDEV as render} from "react/jsx-dev-runtime";
import {localizedProps} from "./translate";
export {Fragment, type JSX} from "react/jsx-dev-runtime";
export const jsxDEV: typeof render = (type, props, ...rest) => render(type, localizedProps(type, props), ...rest);
