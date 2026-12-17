# An alternative to the Makefile:
#   cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
cmake_minimum_required(VERSION 3.16)
project(sri_lanka_national_identity_card LANGUAGES C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_C_EXTENSIONS OFF)

add_library(sri_lanka_national_identity_card STATIC src/sri_lanka_national_identity_card.c)
target_include_directories(sri_lanka_national_identity_card PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)
if(NOT MSVC)
  target_compile_options(sri_lanka_national_identity_card PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
endif()

include(CTest)
if(BUILD_TESTING)
  add_executable(test_sri_lanka_national_identity_card tests/test_sri_lanka_national_identity_card.c)
  target_link_libraries(test_sri_lanka_national_identity_card PRIVATE sri_lanka_national_identity_card)
  if(NOT MSVC)
    target_compile_options(test_sri_lanka_national_identity_card PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
  endif()
  add_test(NAME test_sri_lanka_national_identity_card COMMAND test_sri_lanka_national_identity_card)
endif()
