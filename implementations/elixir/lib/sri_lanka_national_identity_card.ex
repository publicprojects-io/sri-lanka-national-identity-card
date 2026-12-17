defmodule PublicProjects.SriLankaNationalIdentityCard do
  @moduledoc ~S"""
  Validates the National Identity Card Number (NIC) of Sri Lanka (ජාතික හැඳුනුම්පත / தேசிய அடையாள
  அட்டை (National Identity Card number)).

  Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of
  birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016:
  twelve digits (197419202757): the four-digit year of birth, the same day of the year, a
  four-digit serial and the check digit. The check-digit algorithm is not published.

  Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year
  (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit
  year, the same day of the year, a four-digit serial and the check digit. The check-digit
  algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866)
  are checked.

  The rules are tried in order and the first one broken is reported:

  * `:characters`: a character outside the identifier's alphabet, such as a letter where only
    digits belong, a lower-case letter, or a symbol.
  * `:structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block,
    a region code that does not exist, or a serial that is never issued.
  * `:length`: too few or too many characters once separators are removed.
  * `:date`: the embedded date of birth is not a real calendar date.

  Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
  that passes is well formed; it does not prove that the identifier was issued.

  ## Examples

      iex> PublicProjects.SriLankaNationalIdentityCard.validate("742192757V")
      :ok
      iex> PublicProjects.SriLankaNationalIdentityCard.validate("§42192757V")
      {:error, :characters}
      iex> PublicProjects.SriLankaNationalIdentityCard.compact("742192757V")
      "742192757V"

  This module is the Elixir twin of the Rust crate `sri-lanka-national-identity-card`: same rules,
  same error kinds, same worked examples. The contract is in `spec/index.md`.
  """

  @enforce_keys [:value]
  defstruct [:value]

  @typedoc """
  A National Identity Card Number (NIC) (Sri Lanka) that has passed `validate/1`, held in its
  compact form. Make one with `parse/1` or `parse!/1`; two spellings of one identifier give equal
  structs.
  """
  @type t :: %__MODULE__{value: String.t()}

  @typedoc """
  Why an identifier failed validation: which rule it broke. The kinds are the same in every
  identifier package of this family, and match the Rust crates' `Error` variants:

  * `:characters`: Characters that cannot appear in this identifier. For this identifier: a
    character outside the identifier's alphabet, such as a letter where only digits belong, a
    lower-case letter, or a symbol.
  * `:length`: The wrong number of characters. For this identifier: too few or too many characters
    once separators are removed.
  * `:checksum`: The check digit or check letter does not match. Never reported by this
    identifier; it exists so that every identifier package has the same error kinds.
  * `:date`: An embedded date of birth that is not a real calendar date. For this identifier: the
    embedded date of birth is not a real calendar date.
  * `:structure`: Another structural rule of the scheme (an unassigned prefix, a reserved block,
    an impossible serial). For this identifier: a rule of the scheme is broken, such as an
    unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
    never issued.
  """
  @type kind :: :characters | :length | :checksum | :date | :structure

  defmodule Error do
    @moduledoc """
    Raised by `PublicProjects.SriLankaNationalIdentityCard.parse!/1` when a value fails
    validation. The `:kind` field is the rule broken; the message is
    `PublicProjects.SriLankaNationalIdentityCard.describe(kind)` and never contains any part of
    the input, so it is safe to log.
    """
    defexception [:kind]

    @type t :: %__MODULE__{kind: PublicProjects.SriLankaNationalIdentityCard.kind()}

    @impl true
    def message(%__MODULE__{kind: kind}),
      do: PublicProjects.SriLankaNationalIdentityCard.describe(kind)
  end

  @doc ~S"""
  Validates a National Identity Card Number (NIC) (Sri Lanka). The value is first reduced to its
  compact form; the rules then run in order and the first one broken is returned as `{:error,
  kind}`. Returns `:ok` when every rule passes. A passing value is well formed; it is not proof
  that the identifier was issued.

  ## Examples

      iex> PublicProjects.SriLankaNationalIdentityCard.validate("742192757V")
      :ok
      iex> PublicProjects.SriLankaNationalIdentityCard.validate("§42192757V")
      {:error, :characters}
  """
  @spec validate(String.t()) :: :ok | {:error, kind()}
  def validate(value) when is_binary(value) do
    # Separators are removed first, then the identifier's own rules run on what remains.
    validate_compact(compact_unchecked(value))
  end

  @doc ~S"""
  Returns `true` when `validate/1` accepts the identifier.

  ## Examples

      iex> PublicProjects.SriLankaNationalIdentityCard.valid?("742192757V")
      true
      iex> PublicProjects.SriLankaNationalIdentityCard.valid?("")
      false
  """
  @spec valid?(String.t()) :: boolean()
  def valid?(value) when is_binary(value), do: validate(value) == :ok

  @doc ~S"""
  Returns the form that is validated and stored. The identifier with its separators (space, dot,
  dash, slash) removed; nothing else is touched. It never fails: validation, not normalization,
  decides whether a value is acceptable. Applying it twice gives the same result as applying it
  once.

  ## Examples

      iex> PublicProjects.SriLankaNationalIdentityCard.compact("742192757V")
      "742192757V"
  """
  @spec compact(String.t()) :: String.t()
  def compact(value) when is_binary(value), do: compact_unchecked(value)

  @doc ~S"""
  Returns the fixed, lower-case description of an error kind, the same text as the Rust crate's
  `Display`. It never contains any part of the input.

  ## Examples

      iex> PublicProjects.SriLankaNationalIdentityCard.describe(:checksum)
      "the check digit or check letter does not match"
  """
  @spec describe(kind()) :: String.t()
  def describe(:characters), do: "characters that cannot appear in this identifier"

  def describe(:length), do: "the wrong number of characters"

  def describe(:checksum), do: "the check digit or check letter does not match"

  def describe(:date), do: "an embedded date that is not a real calendar date"

  def describe(:structure), do: "a structural rule of the scheme is broken"

  @doc ~S"""
  Validates the identifier and keeps its compact form in a `PublicProjects.SriLankaNationalIdentityCard` struct.

  ## Examples

      iex> PublicProjects.SriLankaNationalIdentityCard.parse("742192757V")
      {:ok, %PublicProjects.SriLankaNationalIdentityCard{value: "742192757V"}}
      iex> PublicProjects.SriLankaNationalIdentityCard.parse("§42192757V")
      {:error, :characters}
  """
  @spec parse(String.t()) :: {:ok, t()} | {:error, kind()}
  def parse(value) when is_binary(value) do
    case validate(value) do
      :ok -> {:ok, %__MODULE__{value: compact_unchecked(value)}}
      {:error, kind} -> {:error, kind}
    end
  end

  @doc ~S"""
  Like `parse/1`, but returns the struct itself and raises `PublicProjects.SriLankaNationalIdentityCard.Error` when the value
  is not valid.

  ## Examples

      iex> to_string(PublicProjects.SriLankaNationalIdentityCard.parse!("742192757V"))
      "742192757V"
      iex> PublicProjects.SriLankaNationalIdentityCard.parse!("§42192757V")
      ** (PublicProjects.SriLankaNationalIdentityCard.Error) characters that cannot appear in this identifier
  """
  @spec parse!(String.t()) :: t()
  def parse!(value) when is_binary(value) do
    case parse(value) do
      {:ok, id} -> id
      {:error, kind} -> raise Error, kind: kind
    end
  end

  defimpl String.Chars do
    def to_string(%{value: value}), do: value
  end

  # -------------------------------------------------------------------------------------------
  # The validator. It receives the compact form and applies the scheme's rules in order,
  # returning the first rule broken as {:error, kind}, or :ok when every rule passes. It
  # returns exactly what the Rust crate's validator returns for the same input.

  defp validate_compact(s) do
    # Only digits and upper-case letters may appear (the old form ends in V or X).
    if not is_upper_alnum(s) do
      {:error, :characters}
    else
      # Pick out the three-digit day-of-year field according to the form:
      # old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
      # new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
      # any other length is Length.
      day =
        cond do
          byte_size(s) == 10 and is_digits(binary_part(s, 0, 9)) and :binary.at(s, 9) in [?V, ?X] ->
            field(binary_part(s, 2, 3))

          byte_size(s) == 12 and is_digits(s) ->
            field(binary_part(s, 4, 3))

          byte_size(s) in [10, 12] ->
            :structure

          true ->
            :length
        end

      cond do
        is_atom(day) -> {:error, day}
        # The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
        # error. No check digit is applied because none is published.
        day in 1..366 or day in 501..866 -> :ok
        true -> {:error, :date}
      end
    end
  end

  # Removes separators; see compact/1.
  defp compact_unchecked(value) do
    strip_separators(value)
  end

  # -------------------------------------------------------------------------------------------
  # Private helpers. Each identifier package carries its own copy of the helpers it uses, so
  # the packages share no code and have no dependencies.

  # The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
  # The separators are ASCII, so working on bytes leaves every multi-byte character intact.
  defp strip_separators(value) do
    for <<b <- value>>, b not in [?\s, ?., ?-, ?/], into: "", do: <<b>>
  end

  # True when `s` is non-empty and every byte is an ASCII digit.
  defp is_digits(s) do
    s != "" and Enum.all?(:binary.bin_to_list(s), &(&1 in ?0..?9))
  end

  # True when `s` is non-empty and every byte is an ASCII digit or upper-case letter.
  defp is_upper_alnum(s) do
    s != "" and Enum.all?(:binary.bin_to_list(s), &(&1 in ?0..?9 or &1 in ?A..?Z))
  end

  # The decimal value of an all-digit string; long input saturates at 2^64 - 1, as Rust's u64.
  defp number(s) do
    for <<b <- s>>, reduce: 0 do
      n -> min(n * 10 + rem(b + 208, 256), 18_446_744_073_709_551_615)
    end
  end

  # The decimal value of a short all-digit field (a day, a month, a year); saturates at 2^32 - 1.
  defp field(s) do
    min(number(s), 4_294_967_295)
  end
end
