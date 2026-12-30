import Select, { components } from "react-select";
import { Search, Check } from "lucide-react";

// Always display the selected value
const CustomValueContainer = (props) => {
  const selected = props.getValue()[0];

  return (
    <components.ValueContainer {...props}>
      <span className="search-select-value">
        {selected?.label || props.selectProps.placeholder}
      </span>

      {props.children}
    </components.ValueContainer>
  );
};

// Position React Select's search input inside the dropdown
const CustomInput = (props) => {
  const isOpen = props.selectProps.menuIsOpen;

  return (
    <div
      className={`dropdown-search-field ${isOpen ? "is-open" : ""}`}
      onMouseDown={(e) => {
        e.stopPropagation();

        if (e.target.tagName !== "INPUT") {
          e.preventDefault();
        }
      }}
    >
      <Search size={16} />

      <components.Input
        {...props}
        isHidden={!isOpen}
        placeholder={isOpen ? props.selectProps.placeholder : ""}
      />
    </div>
  );
};

// Selected option with checkmark
const CustomOption = (props) => (
  <components.Option {...props}>
    <div className="search-select-option">
      <span>{props.children}</span>

      <div className="search-select-option-icons">
        {props.data.hasAuditChange && (
          <span
            className="menu-option-change-dot"
            role="img"
            aria-label="Contains recent changes"
          />
        )}

        {props.isSelected && <Check size={16} />}
      </div>
    </div>
  </components.Option>
);

const customComponents = {
  ValueContainer: CustomValueContainer,
  Input: CustomInput,
  Option: CustomOption,
  IndicatorSeparator: null,
  Placeholder: () => null,
};

const SearchableSelect = ({
  options,
  value,
  onChange,
  placeholder,
  disabled,
  id,
}) => {
  return (
    <Select
      inputId={id}
      className="custom-search-select"
      classNamePrefix="search-filter"
      components={customComponents}
      options={options}
      value={options.find((option) => option.value === String(value)) || null}
      onChange={(selected) => onChange(selected.value)}
      placeholder={placeholder}
      filterOption={(option, inputValue) =>
        option.label.toLowerCase().startsWith(inputValue.trim().toLowerCase())
      }
      isSearchable
      isDisabled={disabled}
      controlShouldRenderValue={false}
      menuPlacement="bottom"
      maxMenuHeight={250}
      backspaceRemovesValue={false}
      tabSelectsValue={false}
      noOptionsMessage={() => "No matching results"}
    />
  );
};

export default SearchableSelect;
