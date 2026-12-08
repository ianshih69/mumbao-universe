import {jsx as render, jsxs as renderMany} from "react/jsx-runtime";
import {localizedProps} from "./translate";
export {Fragment, type JSX} from "react/jsx-runtime";
export const jsx: typeof render = (type, props, key) => render(type, localizedProps(type, props), key);
export const jsxs: typeof renderMany = (type, props, key) => renderMany(type, localizedProps(type, props), key);
